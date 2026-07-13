import { Colors } from '@/assets/images/CSS/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Formik } from 'formik';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../../config/firebaseConfig';
// import validationSchema from '../../ma';
import validationSchema from '../../utils/signUpSchema';

const Signup = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  const handleSignup = async (values) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const userCredentials = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password,
      );
      const user = userCredentials.user;
      const signUpData = {
        email: values.email,
        createdAt: new Date(),
        name: values.name,
        number: values.number,
        role: values.isAdmin ? 'admin' : 'user',
        ...(values.isAdmin && { code: values.adminCode }),
        uid: user.uid,
      };

      await setDoc(doc(db, 'users', user.uid), signUpData);

      await AsyncStorage.setItem('userEmail', signUpData.email);
      await AsyncStorage.setItem('userName', signUpData.name);
      await AsyncStorage.setItem('userNumber', signUpData.number);
      await AsyncStorage.setItem('userRole', signUpData.role);
      await AsyncStorage.setItem('userId', user.uid);

      if (signUpData.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/home');
      }
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert(
          'Sign Up failed!',
          'already signed up with this email. Please use a different email',
          [{ text: 'OK' }],
        );
      } else if (error.code === 'permission-denied') {
        Alert.alert(
          'Invalid admin code',
          'The admin code you entered is not valid. Please check and try again.',
          [{ text: 'OK' }],
        );
      } else {
        Alert.alert(
          'Sign Up failed!',
          'Error while signing up. Please try later.',
          [{ text: 'OK' }],
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: '#fff', flex: 1 }}>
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
          <View style={{ flex: 1, marginVertical: 20 }}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={style.img}
            />
          </View>
          <Text style={style.mainTxt}>Let's get you started.</Text>

          <Formik
            initialValues={{
              name: '',
              number: '',
              email: '',
              password: '',
              confirmPassword: '',
              isAdmin: false,
              adminCode: '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSignup}
          >
            {({
              handleBlur,
              handleChange,
              handleSubmit,
              setFieldValue,
              setFieldTouched,
              values,
              touched,
              errors,
            }) => (
              <View>
                <Text style={style.valueTxt}>Full Name</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  value={values.name}
                  editable={!isLoading}
                  autoCapitalize='words'
                />
                {touched.name && errors.name && (
                  <Text style={{ color: 'red' }}>{errors.name}</Text>
                )}

                <Text style={style.valueTxt}>Email</Text>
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

                <Text style={style.valueTxt}>Password</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  secureTextEntry
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  value={values.password}
                  editable={!isLoading}
                />
                {touched.password && errors.password && (
                  <Text style={{ color: 'red' }}>{errors.password}</Text>
                )}

                <Text style={style.valueTxt}>Confirm Password</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  secureTextEntry
                  onChangeText={handleChange('confirmPassword')}
                  onBlur={handleBlur('confirmPassword')}
                  value={values.confirmPassword}
                  editable={!isLoading}
                />
                {touched.confirmPassword && errors.confirmPassword && (
                  <Text style={{ color: 'red' }}>{errors.confirmPassword}</Text>
                )}

                <Text style={style.valueTxt}>Phone Number</Text>
                <TextInput
                  style={[style.inputTxt, isLoading && style.disabledInput]}
                  onChangeText={handleChange('number')}
                  onBlur={handleBlur('number')}
                  value={values.number}
                  keyboardType='phone-pad'
                  editable={!isLoading}
                />
                {touched.number && errors.number && (
                  <Text style={{ color: 'red' }}>{errors.number}</Text>
                )}

                <TouchableOpacity
                  style={style.checkboxRow}
                  disabled={isLoading}
                  onPress={() => {
                    const next = !values.isAdmin;
                    setFieldValue('isAdmin', next);
                    if (next) {
                      setShowAdminModal(true);
                    } else {
                      setFieldValue('adminCode', '');
                      setShowAdminModal(false);
                    }
                  }}
                >
                  <View
                    style={[
                      style.checkboxBox,
                      values.isAdmin && style.checkboxBoxChecked,
                    ]}
                  >
                    {values.isAdmin && (
                      <Text style={style.checkboxTick}>✓</Text>
                    )}
                  </View>
                  <Text style={style.checkboxLabel}>Sign up as admin</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSubmit}
                  style={[style.btnSignup, isLoading && style.disabledbtn]}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Colors.Primary} />
                  ) : (
                    <Text style={style.Signuptxt}>Sign Up</Text>
                  )}
                </TouchableOpacity>

                <Modal
                  visible={showAdminModal}
                  animationType='slide'
                  transparent
                  onRequestClose={() => {
                    setFieldValue('isAdmin', false);
                    setFieldValue('adminCode', '');
                    setShowAdminModal(false);
                  }}
                >
                  <View style={style.modalOverlay}>
                    <View style={style.modalSheet}>
                      <Text style={style.modalTitle}>Admin Verification</Text>
                      <Text style={style.modalSubtitle}>
                        Enter the admin code to register as an administrator.
                      </Text>

                      <TextInput
                        style={style.inputTxt}
                        placeholder='Admin code'
                        placeholderTextColor='#999'
                        autoCapitalize='characters'
                        value={values.adminCode}
                        onChangeText={handleChange('adminCode')}
                        onBlur={handleBlur('adminCode')}
                      />
                      {touched.adminCode && errors.adminCode && (
                        <Text style={{ color: 'red', paddingTop: 6 }}>
                          {errors.adminCode}
                        </Text>
                      )}

                      <View style={style.modalBtnRow}>
                        <TouchableOpacity
                          style={[style.modalBtn, style.modalCancel]}
                          onPress={() => {
                            setFieldValue('isAdmin', false);
                            setFieldValue('adminCode', '');
                            setShowAdminModal(false);
                          }}
                        >
                          <Text style={style.modalCancelTxt}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[style.modalBtn, style.modalConfirm]}
                          onPress={() => {
                            if (
                              !values.adminCode ||
                              values.adminCode.trim() === ''
                            ) {
                              setFieldTouched('adminCode', true);
                              return;
                            }
                            setShowAdminModal(false);
                          }}
                        >
                          <Text style={style.modalConfirmTxt}>Done</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </Modal>
              </View>
            )}
          </Formik>
          <View style={style.Usertxt}>
            <Text style={style.Usertxt}>Already a User?</Text>
            <TouchableOpacity
              style={{ paddingTop: 20 }}
              onPress={() => router.push('/signin')}
            >
              <Text style={style.btnRoute}> Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default Signup;

const style = StyleSheet.create({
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
  btnSignup: {
    backgroundColor: Colors.Primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },
  Signuptxt: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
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
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 18,
    gap: 10,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.Primary,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: Colors.Primary,
  },
  checkboxTick: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  checkboxLabel: {
    color: 'black',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#1b1818',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
    borderTopWidth: 2,
    borderColor: Colors.Primary,
    gap: 6,
  },
  modalTitle: {
    color: Colors.tert,
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalSubtitle: {
    color: 'white',
    fontSize: 13,
    paddingBottom: 14,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 20,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
  },
  modalCancel: {
    borderWidth: 2,
    borderColor: Colors.tert,
  },
  modalCancelTxt: {
    color: Colors.tert,
    fontWeight: 'bold',
  },
  modalConfirm: {
    backgroundColor: Colors.tert,
  },
  modalConfirmTxt: {
    color: '#1b1818',
    fontWeight: 'bold',
  },
});
