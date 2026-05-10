import { withLayoutContext } from "expo-router";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Ionicons } from '@expo/vector-icons';
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { Navigator } = createMaterialTopTabNavigator();
export const MaterialTopTabs = withLayoutContext(Navigator);

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  
  return (
    <MaterialTopTabs
      tabBarPosition="bottom"
      initialRouteName="index"
      screenOptions={{
        tabBarStyle: { 
          backgroundColor: '#0F172A', 
          borderTopColor: 'rgba(255,255,255,0.1)',
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 8,
          height: Platform.OS === 'ios' ? 80 + insets.bottom : 65,
        },
        tabBarActiveTintColor: '#00BFA6',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
        tabBarIndicatorStyle: {
          backgroundColor: '#00BFA6',
          top: 0,
          height: 3,
        },
        tabBarPressOpacity: 0.8,
        tabBarLabelStyle: {
          fontSize: 10,
          textTransform: 'none',
          fontWeight: '600',
          marginTop: 2,
        },

        swipeEnabled: true,
        animationEnabled: true,
      }}
>
      <MaterialTopTabs.Screen
        name="index"
        options={{
          title: "Accueil",
          tabBarIcon: ({ color }: { color: string }) => (
            <Ionicons name="home" size={22} color={color} />
          ),
        }}
      />
      <MaterialTopTabs.Screen
        name="properties"
        options={{
          title: "Annonces",
          tabBarIcon: ({ color }: { color: string }) => (
             <Ionicons name="search" size={22} color={color} />
          ),
        }}
      />
      <MaterialTopTabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }: { color: string }) => (
             <Ionicons name="person" size={22} color={color} />
          ),
        }}
      />
    </MaterialTopTabs>
  );
}