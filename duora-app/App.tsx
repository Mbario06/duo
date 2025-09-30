import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { DuoProvider } from './src/context/DuoContext';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <DuoProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </DuoProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
