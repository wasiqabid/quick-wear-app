import { Colors } from '@/assets/images/CSS/Colors';
import { auth, db } from '@/config/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Formik } from 'formik';
import React, { useState } from 'react';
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
// import validationSchema from '@/utils/signUpSchema';
import validationSchema from '../../utils/signinSchema';
const Signin = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignin = async (values) => {
    if (isLoading) rturn;
    setIsLoading(true);

    try {
      const userCredentials = await signInWithEmailAndPassword(
        auth,
        values.email,
        values.password,
      );
      const user = userCredentials.user;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const signinData = userDoc.data();
        console.log('role login', signinData.role);
        await AsyncStorage.setItem('userEmail', signinData.email);
        await AsyncStorage.setItem('userRole', signinData.role);
        await AsyncStorage.setItem('userName', signinData.name);
        await AsyncStorage.setItem('userNumber', signinData.number);

        if (signinData.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/home');
        }
      } else {
        console.log('no such document.');
      }
    } catch (error) {
      if (error.code === 'auth/invalid-credential') {
        Alert.alert('Sign In failed!', 'Incorrect password. please try again', [
          { text: 'OK' },
        ]);
      } else {
        Alert.alert(
          'Sign in failed!',
          'Error while signing in. Please try later.',
          [{ text: 'OK' }],
        );
      }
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
        <View style={style.mainView}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={style.img}
          />
          <Text style={style.mainTxt}>Sign In Here.</Text>
          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSignin}
          >
            {({
              handleBlur,
              handleChange,
              handleSubmit,
              values,
              errors,
              touched,
            }) => (
              <View>
                <Text style={style.valueTxt}>Email:</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  keyboardType='email-address'
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                  editable={!isLoading}
                />
                {touched.email && errors.email && (
                  <Text style={{ color: 'red' }}>{errors.email}</Text>
                )}
                <Text style={style.valueTxt}>Password:</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  secureTextEntry
                  value={values.password}
                  editable={!isLoading}
                />
                {touched.password && errors.password && (
                  <Text style={{ color: 'red' }}>{errors.password}</Text>
                )}

                <TouchableOpacity
                  onPress={handleSubmit}
                  style={[style.btnSignin, isLoading && style.disabledbtn]}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Colors.Primary} />
                  ) : (
                    <Text style={style.signinTxt}>Sign In</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Formik>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default Signin;

const style = StyleSheet.create({
  safeView: {
    backgroundColor: '#fff',
    flex: 1,
  },

  mainView: {
    paddingHorizontal: 50,
    backgroundColor: '#fff',
    gap: 10,
  },

  img: {
    width: 230,
    height: 200,
    alignSelf: 'center',
    resizeMode: 'cover',
  },

  mainTxt: {
    paddingTop: 60,
    paddingBottom: 10,
    color: 'black',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },

  btnSignin: {
    backgroundColor: Colors.Primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },

  signinTxt: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.Secondary,
  },

  inputTxt: {
    backgroundColor: Colors.light.tabIconDefault,
    color: 'black',
    borderColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderRadius: 15,
  },

  valueTxt: {
    color: Colors.Primary,
    fontWeight: 'bold',
    paddingVertical: 10,
  },

  Usertxt: {
    paddingTop: 20,
    color: 'black',
    fontWeight: '600',
    textAlign: 'center',
    alignSelf: 'center',
  },

  btnRoute: {
    paddingLeft: 5,
    color: Colors.Primary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    fontSize: 16,
  },

  disabledbtn: {
    backgroundColor: '#4F6275',
  },

  disabledInput: {
    backgroundColor: 'rgba(163, 163, 163, 0.25)',
    color: '#999999',
  },
});
