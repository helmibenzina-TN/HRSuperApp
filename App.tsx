/**
 * HR Super App
 * Employee Management and Engagement Platform
 *
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import EnhancedAppNavigator from './src/navigation/EnhancedAppNavigator';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <EnhancedAppNavigator />
    </SafeAreaProvider>
  );
}

export default App;
