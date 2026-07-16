import { getAuth } from 'firebase/auth';
import { addDoc, collection } from 'firebase/firestore';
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
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const AddProduct = async () => {
    if (!name || !imageUrl || !description || !price) {
      Alert.alert('Error', 'Please fill all the fields');
      return;
    }

    if (isLoading) return;

    setIsLoading(true);

    try {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        Alert.alert('Error', 'Admin not authenticated.');
        return;
      }

      // Selected User IDs
      // const userToAssign = assignedUsers.map((u) => u.id);
      const userToAssign = assignedUsers;

      // Product Visibility
      const isPublic = userToAssign.length === 0;

      await addDoc(collection(db, 'products'), {
        name: name.trim(),
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        price: Number(price),

        users: userToAssign,
        isPublic,

        assignedBy: user.uid,
        likedBy: [],
        createdAt: new Date(),
      });

      // Clear Form
      setName('');
      setImageUrl('');
      setDescription('');
      setPrice('');
      setAssignedUsers([]);

      Alert.alert('Success', 'Product uploaded successfully!');
    } catch (error) {
      console.log('Firebase Error:', error);
      Alert.alert('Error', 'Could not upload product.');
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
            // multiline
            numberOfLines={3}
            style={[style.input, isLoading && style.disabledInput]}
            editable={!isLoading}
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
    flex: 1,
    backgroundColor: '#fff',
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
    borderRadius: 15,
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
    backgroundColor: 'rgba(163,163,163,0.25)',
    color: '#999',
  },

  img: {
    width: 230,
    height: 200,
    resizeMode: 'cover',
    alignSelf: 'center',
  },

  dropdown: {
    padding: 25,
    flex: 1,
  },
});
