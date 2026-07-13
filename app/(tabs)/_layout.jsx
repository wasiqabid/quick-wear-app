import { db } from '@/config/firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Colors } from '../../assets/images/CSS/Colors';

const TabsLayout = () => {
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();

    // Waits for Firebase to finish restoring the session (async on web refresh).
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        console.log('no user logged in');
        setUserRole(null);
        setIsLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setUserRole(docSnap.data().role);
        } else {
          console.log('user data not found');
          setUserRole(null);
        }
      } catch (error) {
        console.log('error fetching data', error);
        setUserRole(null);
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe; // cleanup listener on unmount
  }, []);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size='large' />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.Primary,
        tabBarInactiveTintColor: Colors.light.tabIconDefault,
        tabBarStyle: {
          backgroundColor: Colors.light.background,
          height: 80,
          paddingBottom: 14,
          borderTopWidth: 1,
          borderTopColor: '#EAEAEA',
        },
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name='home'
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <Ionicons name='home' size={22} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name='favourites'
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color }) => (
            <Ionicons name='heart' size={22} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name='profile'
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <Ionicons name='person-sharp' size={22} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name='admin'
        options={{
          href: userRole === 'admin' ? '/admin' : null,
          title: 'Admin',
          tabBarIcon: ({ color }) => (
            <Ionicons name='shield' size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabsLayout;
