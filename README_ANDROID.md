# Инструкция по настройке Android Приложения (Android Studio)

Вы успешно добавили поддержку Android через Capacitor. Теперь, когда вы откроете проект в Android Studio, выполните следующие шаги для настройки иконки и экрана приветствия (Splash Screen).

## 1. Настройка Иконки Приложения
В Android Studio:
1. Нажмите правой кнопкой мыши на папку `app` в дереве проекта.
2. Выберите `New > Image Asset`.
3. В поле **Icon Type** выберите `Launcher Icons (Adaptive and Legacy)`.
4. В поле **Path** выберите ваше изображение (логотип).
5. На вкладке **Background Layer** выберите цвет фона (рекомендуется черный `#000000` для Aegis).
6. Нажмите **Next > Finish**.

## 2. Настройка Экрана Приветствия (Splash Screen)
Capacitor 6 использует стандартный Android Splash Screen API.
Для базовой настройки:
1. Перейдите в `android/app/src/main/res/values/styles.xml`.
2. Найдите тему `AppTheme.NoActionBar.Launch`.
3. Вы можете изменить `windowSplashScreenBackground` (фон) и `windowSplashScreenAnimatedIcon` (иконка в центре).

## 3. Сборка APK / Bundle
Для создания файла для установки:
1. В верхнем меню Android Studio выберите `Build > Build Bundle(s) / APK(s) > Build APK(s)`.
2. После завершения в правом нижнем углу появится уведомление с кнопкой **locate** — нажмите её, чтобы найти ваш `.apk` файл.

## 4. Обновление кода в Android
Если вы внесли изменения в React-код здесь, в AI Studio, выполните:
```bash
npm run build
npx cap copy android
```
Затем в Android Studio просто нажмите **Run** или **Rebuild Project**.

---
**Совет:** Для автоматической генерации всех размеров иконок можно использовать инструмент:
`npm install @capacitor/assets --save-dev`
Затем положите `logo.png` в папку `assets` и запустите:
`npx capacitor-assets generate --android`
