// navigation/Tabs.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import ProjectsScreen from "../screens/ProjectsScreen";
import { Ionicons } from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

export default function Tabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: true,
      tabBarIcon: ({ color, size }) => {
        const name = route.name === "Projects" ? "list" : "ellipse";
        return <Ionicons name={name} size={size} color={color} />;
      },
    })}>
      <Tab.Screen name="Projects" component={ProjectsScreen} />
      {/* You said two screens only; second tab is optional placeholder if you want. 
          To strictly have only Projects tab, remove other tabs. */}
    </Tab.Navigator>
  );
}
