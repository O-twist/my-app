
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import Tabs from "./navigation/Tabs";
import TasksScreen from "./screens/TasksScreen";
import { SelectedProjectProvider } from "./context/SelectedProjectContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Text } from "react-native";

const Stack = createStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SelectedProjectProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="HomeTabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Tasks" component={TasksScreen} options={{ title: "Tasks" }} />
          </Stack.Navigator>
        </NavigationContainer>
      </SelectedProjectProvider>
    </GestureHandlerRootView>
  );
}
