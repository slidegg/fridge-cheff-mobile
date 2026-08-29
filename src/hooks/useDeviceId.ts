import { useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { useAppStore } from '@/store';
import { api } from '@/api/client';

const DEVICE_ID_KEY = 'fridge_cheff_device_id';

export function useDeviceId() {
  const { setDeviceId, setReady } = useAppStore();

  useEffect(() => {
    (async () => {
      try {
        let id = await SecureStore.getItemAsync(DEVICE_ID_KEY);
        if (!id) {
          id = Crypto.randomUUID();
          await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
        }
        await api.POST('/api/devices/register', { body: { deviceId: id } });
        setDeviceId(id);
      } catch (e) {
        // Still mark ready — app can show a limited offline state
        console.warn('Device init failed:', e);
      } finally {
        setReady();
      }
    })();
  }, []);
}
