import { Redirect } from 'expo-router';

/**
 * Default app entry: show client experience. Phase 2 will redirect by role.
 */
export default function AppIndex() {
  return <Redirect href="/(app)/(client)" />;
}
