import { Colors } from '@/assets/images/CSS/Colors';
import { useRouter } from 'expo-router';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Index() {
  const router = useRouter();
  const handleSignup = () => {
    router.push('/signup');
  };

  return (
    <SafeAreaView style={style.SafeAreaView}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={style.mainView}>
          <Image
            source={require('../assets/images/logo.png')}
            style={style.img}
          />
          <View style={style.btnView}>
            <TouchableOpacity onPress={handleSignup} style={style.btnSignup}>
              <Text style={style.Signuptxt}>Sign Up</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/signin')}
              style={style.btnSignup}
            >
              <Text style={style.Signuptxt}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const style = StyleSheet.create({
  SafeAreaView: {
    flex: 1,
    backgroundColor: Colors.Secondary,
  },

  mainView: {
    paddingHorizontal: 50,
    backgroundColor: Colors.Secondary,
  },
  img: {
    width: 400,
    height: 300,
    marginVertical: 40,
    alignSelf: 'center',
  },

  btnView: {
    justifyContent: 'space-between',
    gap: 20,
  },

  btnSignup: {
    backgroundColor: Colors.Primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
  },

  Signuptxt: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
