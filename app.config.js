const appJson = require('./app.json');

module.exports = () => {
  const expo = appJson.expo;
  return {
    ...expo,
    extra: {
      ...(expo.extra || {}),
      revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '',
      revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '',
    },
  };
};
