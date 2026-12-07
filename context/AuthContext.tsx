import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useReducer, useState } from 'react';
import { GET_CURRENT_USER, UPDATE_ENGINEER } from '../actions/authActions';
import { messaging } from '@/hooks/messaging';

interface AuthState {
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (params: { user: any; token: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const intialState = {
  user: null as any,
  isAuthenticated: false,
};

const authReducer = (state = intialState, action: any) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload?.user || state.user,
      };

    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
      };

    default:
      return state;
  }
};

export const AuthContext = createContext<AuthState | undefined>(undefined);

export default function AuthProvider({ children }: any) {
  const [state, dispatch] = useReducer(authReducer, intialState);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('token');

      if (token) {
        // Use your new `checkToken` service function
        const userId = JSON.parse(atob(token.split('.')[1]));

        const [freshUser, fcmToken] = await Promise.all([
          GET_CURRENT_USER(userId.id),
          messaging ? messaging().getToken() : null,
        ]);

        if (freshUser.success) {
          // null in Expo Go: keep the token already saved for this engineer
          if (fcmToken !== null && freshUser.data && freshUser.data?.apptoken !== fcmToken) {
            await UPDATE_ENGINEER(freshUser.data._id, fcmToken);
          }
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { user: freshUser.data, token },
          });
        } else {
          // Token is invalid or expired (checkToken returned null)
          console.warn('Token validation failed. Logging out.');
          await logout();
        }
      } else {
        // No token found
        dispatch({ type: 'LOGOUT' });
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const login = async ({ user, token }: { user: any; token: string }) => {
    try {
      await AsyncStorage.setItem('token', token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await Promise.all([AsyncStorage.removeItem('token')]);
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const authContextValue: AuthState = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    login,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
}
