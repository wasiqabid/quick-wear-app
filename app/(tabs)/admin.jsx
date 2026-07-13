import { getAuth } from 'firebase/auth';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../assets/images/CSS/Colors';
import UserDropdown from '../../components/DropDown';
import { db } from '../../config/firebaseConfig';

const Admin = () => {
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [assignedUsers, setAssignedUsers] = useState([]);

  const AddProduct = async () => {
    if (!name || !imageUrl || !description || !price) {
      Alert.alert('Error', 'Please fill all the fields');
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    try {
      let userToAssign = assignedUsers.map((u) => u.id);

      // If no users selected, assign to ALL users
      if (assignedUsers.length === 0) {
        const userSnapshot = await getDocs(collection(db, 'users'));
        userToAssign = userSnapshot.docs.map((docSnap) => {
          const userData = docSnap.data();
          return {
            id: userData.uid || docSnap.id,
          };
        });
      }

      // const productData = {
      //   name,
      //   imageUrl,
      //   description,
      //   price: Number(price),
      // };
      const auth = getAuth();
      const user = auth.currentUser;

      const productRef = await addDoc(collection(db, 'products'), {
        name,
        imageUrl,
        description,
        price: Number(price),
        createdAt: new Date(),

        users: userToAssign.map((u) => u.id),
        assignedBy: user.uid,
        likedBy: [],
      });

      // await setDoc(doc(db, 'productAssignments', productRef.id), {
      //   products: productData,
      //   users: userToAssign,
      //   createdAt: new Date(),
      // });

      setName('');
      setImageUrl('');
      setDescription('');
      setPrice('');
      setAssignedUsers([]);

      Alert.alert('Success', 'Product uploaded successfully!');
    } catch (error) {
      console.log('Firebase Error:', error);
      Alert.alert('Error', 'Could not add product. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={style.safeView}>
      <KeyboardAwareScrollView
        enableOnAndroid
        enableAutomaticScroll
        extraHeight={150}
        extraScrollHeight={150}
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 50,
        }}
      >
        <View>
          <Image
            source={require('../../assets/images/logo.png')}
            style={style.img}
          />
        </View>

        <View style={style.dropdown}>
          <UserDropdown
            roleFilter='user'
            value={assignedUsers}
            onSelectionChange={setAssignedUsers}
          />
        </View>

        <View style={style.container}>
          <TextInput
            placeholder='Product Name'
            value={name}
            onChangeText={setName}
            style={[style.input, isLoading && style.disabledInput]}
            editable={!isLoading}
            placeholderTextColor='#999'
          />

          <TextInput
            placeholder='Image URL'
            value={imageUrl}
            onChangeText={setImageUrl}
            style={[style.input, isLoading && style.disabledInput]}
            editable={!isLoading}
            placeholderTextColor='#999'
          />

          <TextInput
            placeholder='Description'
            value={description}
            onChangeText={setDescription}
            style={[style.input, isLoading && style.disabledInput]}
            editable={!isLoading}
            numberOfLines={3}
            placeholderTextColor='#999'
          />

          <TextInput
            placeholder='Price'
            value={price}
            onChangeText={setPrice}
            keyboardType='decimal-pad'
            style={[style.input, isLoading && style.disabledInput]}
            editable={!isLoading}
            placeholderTextColor='#999'
          />

          <TouchableOpacity
            style={[style.btnUpload, isLoading && style.disabledBtn]}
            onPress={AddProduct}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.Secondary} />
            ) : (
              <Text style={style.btnTxt}>Upload Product</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default Admin;

const style = StyleSheet.create({
  safeView: {
    backgroundColor: '#fff',
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    gap: 15,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  btnUpload: {
    backgroundColor: Colors.Primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  btnTxt: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.Secondary,
  },
  disabledBtn: {
    backgroundColor: '#4F6275',
    opacity: 0.7,
  },
  disabledInput: {
    backgroundColor: 'rgba(163, 163, 163, 0.25)',
    color: '#999999',
  },
  img: {
    width: 230,
    height: 200,
    alignSelf: 'center',
    resizeMode: 'cover',
  },
  dropdown: {
    padding: 25,
    flex: 1,
  },
});
