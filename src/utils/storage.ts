// import createWebStorage from 'redux-persist/lib/storage/createWebStorage'

import secureLocalStorage from "react-secure-storage";

const createNoopStorage = () => {
  return {
    getItem(_key: any) {
      console.log(_key);
      return Promise.resolve(null);
    },
    setItem(_key: any, value: any) {
      console.log(_key);
      return Promise.resolve(value);
    },
    removeItem(_key: any) {
      console.log(_key);
      return Promise.resolve();
    },
  };
};

const createLocalStorage = () => {
  return {
    getItem(_key: string) {
      const value = secureLocalStorage.getItem(_key);
      return Promise.resolve(value);
    },
    setItem(_key: string, value: string | number | boolean | object) {
      secureLocalStorage.setItem(_key, value);
      return Promise.resolve(value);
    },
    removeItem(_key: string) {
      secureLocalStorage.removeItem(_key);
      return Promise.resolve();
    },
  };
};

//createWebStorage('local')
const storageData = typeof window !== "undefined" ? createLocalStorage() : createNoopStorage();

export default storageData;
