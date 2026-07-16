import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../assets/images/CSS/Colors';
import { auth, db } from '../../config/firebaseConfig';

const Profile = () => {
  const [userEmail, setUserEmail] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userNumber, setUserNumber] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchEmail = async () => {
      const email = await AsyncStorage.getItem('userEmail');
      setUserEmail(email);
    };

    const fetchName = async () => {
      const name = await AsyncStorage.getItem('userName');
      setUserName(name);
    };

    const fetchNumber = async () => {
      const number = await AsyncStorage.getItem('userNumber');
      setUserNumber(number);
    };

    fetchEmail();
    fetchName();
    fetchNumber();
  }, []);

  const handleSaveChanges = async () => {
    try {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        Alert.alert('No user signed in', 'error');
        return;
      }
      const userDocRef = doc(db, 'users', currentUser?.uid);
      await updateDoc(userDocRef, {
        name: userName,
        number: userNumber,
      });

      await AsyncStorage.setItem('userName', userName);
      await AsyncStorage.setItem('userNumber', userNumber);
      Alert.alert('Done.', 'Profile Updated Successfully!');
      setIsEditing(false);
    } catch (error) {
      console.log('error updating profile.', error);
    }
  };

  const handleSignout = async () => {
    try {
      await AsyncStorage.multiRemove(['userEmail', 'userName', 'userNumber']);

      setUserEmail(null);
      setUserName(null);
      setUserNumber(null);
      setIsEditing(false);

      await signOut(auth);
      Alert.alert('you have been loged out');
      router.replace('/signin');
    } catch (error) {
      Alert.alert('error while loggine out ');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: Colors.Secondary,
        paddingBottom: 30,
        justifyContent: 'space-between',
      }}
    >
      <View style={style.page}>
        <View style={{ alignItems: 'center' }}>
          <Image
            style={style.img}
            source={require('../../assets/images/logo.png')}
          />
        </View>
        <Text style={style.profile}>User Profile</Text>
        <View style={style.formView}>
          <View style={style.view}>
            <Text style={style.LabelTxt}>Name:</Text>
            {isEditing ? (
              <TextInput
                style={style.input}
                value={userName}
                onChangeText={setUserName}
                placeholder='Enter Name'
                placeholderTextColor='#666'
                autoCapitalize='words'
              />
            ) : (
              <Text style={style.LabelTxt}>{userName}</Text>
            )}
          </View>

          <View style={style.view}>
            <Text style={style.LabelTxt}>Phone Number:</Text>
            {isEditing ? (
              <TextInput
                style={style.input}
                value={userNumber}
                onChangeText={setUserNumber}
                placeholder='Enter Number'
                placeholderTextColor='#666'
                keyboardType='phone-pad'
              />
            ) : (
              <Text style={style.LabelTxt}>{userNumber}</Text>
            )}
          </View>

          <View style={style.view}>
            <Text style={style.LabelTxt}>Email:{userEmail}</Text>
          </View>
        </View>

        <View style={style.actionBtns}>
          {isEditing ? (
            <>
              <TouchableOpacity
                style={style.btnSubmit}
                onPress={handleSaveChanges}
              >
                <Text style={style.btnTxt}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[style.btnSubmit, { backgroundColor: Colors.dark.text }]}
                onPress={() => setIsEditing(false)}
              >
                <Text style={[style.btnTxt, { color: 'black' }]}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={{ flexDirection: 'column', gap: 15 }}>
              <TouchableOpacity
                style={style.btnSubmit}
                onPress={() => setIsEditing(true)}
              >
                <Text style={style.btnTxt}>Edit Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={style.btnSubmit} onPress={handleSignout}>
                <Text style={style.btnTxt}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default Profile;

const style = StyleSheet.create({
  formView: {
    borderWidth: 2,
    borderColor: Colors.Primary,
    padding: 10,
    borderRadius: 5,
    width: '85%',
    marginBottom: 10,
  },

  img: {
    width: 230,
    height: 150,
    alignSelf: 'center',
  },

  profile: {
    fontSize: 25,
    color: Colors.Primary,
    fontWeight: 'bold',
    marginBottom: 20,
    borderColor: Colors.Primary,
    borderBottomWidth: 3,
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.Secondary,
  },
  LabelTxt: {
    color: 'black',
    fontSize: 15,
    marginBottom: 6,
  },
  btnSubmit: {
    backgroundColor: Colors.Primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
  },
  btnTxt: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.Secondary,
  },
  view: {
    borderWidth: 1,
    borderColor: Colors.Primary,
    padding: 5,
    borderRadius: 5,
    margin: 10,
  },
  input: {
    color: 'black',
    fontSize: 16,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Primary,
  },

  actionBtns: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
    // columnGap: 20,
  },
});
