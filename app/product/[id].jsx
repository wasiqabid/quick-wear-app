import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';

import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../../assets/images/CSS/Colors';
import { auth, db } from '../../config/firebaseConfig';

const ProductDetail = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const uid = auth.currentUser?.uid;

  const fetchUserData = async (uid) => {
    try {
      const userSnap = await getDoc(doc(db, 'users', uid));

      if (userSnap.exists()) {
        return userSnap.data();
      }
    } catch (error) {
      console.log('Error fetching user:', error);
    }

    return null;
  };

  useEffect(() => {
    if (!id) return;

    const productRef = doc(db, 'products', String(id));

    const unsubscribe = onSnapshot(
      productRef,
      async (snapshot) => {
        try {
          if (!snapshot.exists()) {
            setProduct(null);
            setLoading(false);
            return;
          }

          let data = {
            id: snapshot.id,
            ...snapshot.data(),
            likedBy: snapshot.data().likedBy || [],
          };

          if (data.assignedBy) {
            const admin = await fetchUserData(data.assignedBy);

            data = {
              ...data,
              AdminName: admin?.name || 'Unknown',
            };
          }

          setProduct(data);
        } catch (error) {
          console.log('Snapshot error:', error);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.log('Snapshot listener error:', error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [id]);

  const toggleLike = async () => {
    if (!uid || !product) return;

    try {
      const isLiked = (product.likedBy ?? []).includes(uid);

      await updateDoc(doc(db, 'products', product.id), {
        likedBy: isLiked ? arrayRemove(uid) : arrayUnion(uid),
      });
    } catch (error) {
      console.log('Error toggling like:', error);
    }
  };

  const formatPrice = (price) => `Rs. ${Number(price).toLocaleString()}`;

  const isLiked = !!uid && (product?.likedBy ?? []).includes(uid);

  if (loading) {
    return (
      <View style={style.center}>
        <ActivityIndicator size='large' color={Colors.Primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={style.center}>
        <Stack.Screen options={{ title: 'Product' }} />

        <Ionicons name='alert-circle-outline' size={54} color='#bbb' />

        <Text style={style.notFound}>Product not found</Text>

        <TouchableOpacity style={style.backBtn} onPress={() => router.back()}>
          <Text style={style.backBtnText}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={style.safeView} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: product.name ?? 'Product',
        }}
      />

      <ScrollView
        contentContainerStyle={style.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={style.imageWrap}>
          <Image source={{ uri: product.imageUrl }} style={style.image} />

          <TouchableOpacity
            style={style.heartBtn}
            onPress={toggleLike}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={26}
              color={isLiked ? 'red' : 'white'}
            />
          </TouchableOpacity>
        </View>

        <View style={style.info}>
          <Text style={style.name}>{product.name}</Text>

          <Text style={style.price}>{formatPrice(product.price)}</Text>

          {!!product.category && (
            <View style={style.badge}>
              <Text style={style.badgeText}>{product.category}</Text>
            </View>
          )}

          {!!product.description && (
            <>
              <Text style={style.sectionTitle}>Description</Text>

              <Text style={style.description}>{product.description}</Text>
            </>
          )}

          <View style={style.metaRow}>
            <Ionicons name='heart' size={16} color={Colors.Primary} />

            <Text style={style.metaText}>
              {(product.likedBy ?? []).length}{' '}
              {(product.likedBy ?? []).length === 1 ? 'like' : 'likes'}
            </Text>
          </View>

          {!!product.AdminName && (
            <View style={style.metaRow}>
              <Ionicons name='person-outline' size={16} color='#777' />

              <Text style={style.assignedBy}>
                Created by {product.AdminName}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={style.footer}>
        <TouchableOpacity
          style={[style.likeAction, isLiked && style.likeActionActive]}
          onPress={toggleLike}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={22}
            color={isLiked ? '#fff' : Colors.Primary}
          />

          <Text style={[style.likeText, isLiked && style.likeTextActive]}>
            {isLiked ? 'Liked' : 'Like'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ProductDetail;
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
    padding: 24,
  },

  content: {
    paddingBottom: 24,
  },

  imageWrap: {
    position: 'relative',
    width: '100%',
    backgroundColor: '#f4f4f4',
  },

  image: {
    width: '100%',
    height: 420,
    resizeMode: 'cover',
  },

  heartBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  info: {
    padding: 18,
  },

  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111',
  },

  price: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.Primary,
    marginTop: 8,
  },

  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 12,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
    textTransform: 'capitalize',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
    color: '#222',
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#555',
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },

  metaText: {
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
  },

  assignedBy: {
    fontSize: 13,
    color: '#777',
    fontWeight: '500',
  },

  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    backgroundColor: '#fff',
  },

  likeAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.Primary,
    borderRadius: 12,
    paddingVertical: 14,
  },

  likeActionActive: {
    backgroundColor: Colors.Primary,
  },

  likeText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.Primary,
  },

  likeTextActive: {
    color: '#fff',
  },

  notFound: {
    fontSize: 16,
    color: '#888',
    marginTop: 12,
  },

  backBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.Primary,
  },

  backBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
