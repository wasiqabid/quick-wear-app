import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { onAuthStateChanged } from 'firebase/auth';
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../assets/images/CSS/Colors';
import { auth, db } from '../../config/firebaseConfig';

const Home = () => {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const fetchUsersData = async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data();
      }
    } catch (error) {
      console.log('erroe fetching data', error);
    }
    return null;
  };

  const fetchProducts = useCallback(async () => {
    try {
      if (!currentUser?.uid) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));

      const snap = await getDocs(q);
      let list = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            likedBy: data.likedBy || [],
            assignedBy: data.assignedBy,
            // users: data.users,
            // createdAt: data.createdAt,
          };
        })
        .filter((doc) => {
          if (!doc.name) return false;

          // Handle both formats: array of strings OR array of objects
          if (!doc.users || doc.users.length === 0) {
            return false;
          }

          // Check if user is in the array (works with both formats)
          const isAssigned = doc.users.some((user) => {
            // If it's a string (UID directly)
            if (typeof user === 'string') {
              return user === currentUser.uid;
            }
            // If it's an object with id property
            if (typeof user === 'object' && user.id) {
              return user.id === currentUser.uid;
            }
            return false;
          });

          return isAssigned;
        });
      list = await Promise.all(
        list.map(async (product) => {
          if (product.assignedBy) {
            const adminData = await fetchUsersData(product.assignedBy);
            return {
              ...product,
              AdminName: adminData?.name || 'unknown',
            };
          }
          return product;
        }),
      );

      setProducts(list);
    } catch (error) {
      console.log('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      fetchProducts();
    }
  }, [currentUser, fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const toggleLike = async (item) => {
    const isLiked = item.likedBy?.includes(currentUser.uid);
    try {
      const productRef = doc(db, 'products', item.id);
      await updateDoc(productRef, {
        likedBy: isLiked
          ? arrayRemove(currentUser.uid)
          : arrayUnion(currentUser.uid),
      });

      setProducts((prev) =>
        prev.map((product) =>
          product.id === item.id
            ? {
                ...product,
                likedBy: isLiked
                  ? product.likedBy.filter((uid) => uid !== currentUser.uid)
                  : [...(product.likedBy || []), currentUser.uid],
              }
            : product,
        ),
      );
    } catch (error) {
      console.log('Error toggling like:', error);
    }
  };

  const featured = products.slice(0, 4);

  const formatPrice = (p) => `Rs. ${Number(p).toLocaleString()}`;

  const FeaturedCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={style.featuredCard}
        activeOpacity={0.8}
        onPress={() => router.push(`/item/`)}
      >
        <Image source={{ uri: item.imageUrl }} style={style.featuredImg} />
        <View style={style.featuredInfo}>
          <Text style={style.featuredName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={style.price}>{formatPrice(item.price)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const ProductCard = ({ item }) => {
    const isLiked = item.likedBy?.includes(currentUser.uid);

    return (
      <TouchableOpacity style={style.card} activeOpacity={0.8}>
        <View style={{ position: 'relative' }}>
          <Image source={{ uri: item.imageUrl }} style={style.cardImg} />

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              toggleLike(item);
            }}
            style={style.heartBtn}
          >
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={24}
              color={isLiked ? 'red' : 'white'}
            />
          </TouchableOpacity>
        </View>

        <View style={style.cardInfo}>
          <Text style={style.cardName} numberOfLines={2}>
            {item.name}
          </Text>

          <Text style={style.price}>{formatPrice(item.price)}</Text>

          {item.AdminName && (
            <Text style={style.assignedBy}>Created By: {item.AdminName}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const ListHeader = () => (
    <View>
      <Image
        source={require('../../assets/images/logo.png')}
        style={style.logo}
      />
      {featured.length > 0 && (
        <>
          <Text style={style.sectionTitle}>Featured</Text>
          <FlatList
            data={featured}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <FeaturedCard item={item} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={style.featuredRow}
          />
        </>
      )}
      <Text style={style.sectionTitle}>All Products</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={style.center}>
        <ActivityIndicator size='large' color={Colors.Primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={style.safeView}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductCard item={item} />}
        numColumns={2}
        ListHeaderComponent={ListHeader}
        columnWrapperStyle={style.column}
        contentContainerStyle={style.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={style.empty}>
            {products.length === 0
              ? 'No products assigned to you yet'
              : 'No products available'}
          </Text>
        }
      />
    </SafeAreaView>
  );
};

export default Home;

const style = StyleSheet.create({
  safeView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  logo: {
    width: 260,
    height: 190,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginVertical: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 12,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.Primary,
    marginTop: 4,
  },

  featuredRow: {
    gap: 14,
    paddingRight: 4,
  },
  featuredCard: {
    width: 240,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE',
    overflow: 'hidden',
  },
  featuredImg: {
    width: '100%',
    height: 312,
    resizeMode: 'cover',
  },
  featuredInfo: {
    padding: 10,
  },
  featuredName: {
    fontSize: 15,
    fontWeight: '600',
  },

  column: {
    gap: 14,
    marginBottom: 14,
  },
  card: {
    flex: 1,
    maxWidth: '48%',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE',
    overflow: 'hidden',
  },
  cardImg: {
    width: '100%',
    height: 220,
    resizeMode: 'cover',
  },
  cardInfo: {
    padding: 10,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '600',
    minHeight: 36,
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
  },

  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  assignedBy: {
    fontSize: 12,
    color: '#777',
    marginTop: 6,
    fontWeight: '500',
  },
});
