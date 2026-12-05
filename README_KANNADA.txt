ಸಿದ್ದರಬೆಟ್ಟ ಆಯುರ್ವೇದ — Netlify Online Date/Time Hide ವ್ಯವಸ್ಥೆ

ಈ Project ನಲ್ಲಿ ನಿಮ್ಮ ಈಗಿನ HTML ಪುಟ ಮತ್ತು Netlify Function ಸೇರಿವೆ. Date/Time Hide ಮಾಡಿದಾಗ Netlify Blobs ನಲ್ಲಿ Online ಆಗಿ ಉಳಿಯುತ್ತದೆ. ಗ್ರಾಹಕರ ಪುಟಗಳು 30 ಸೆಕೆಂಡ್‌ಗಳಿಗೆ ಒಮ್ಮೆ ಹೊಸ ಲಭ್ಯತೆ ಪಡೆಯುತ್ತವೆ.

Android ಮೊಬೈಲ್‌ನಿಂದ ಪ್ರಕಟಿಸುವ ಕ್ರಮ:
1) ZIP ಫೈಲ್ ಅನ್ನು ಮೊಬೈಲ್‌ನ Downloads ನಲ್ಲಿ Extract ಮಾಡಿ.
2) GitHub ನಲ್ಲಿ ಹೊಸ Private repository ರಚಿಸಿ.
3) Extract ಮಾಡಿದ project ಒಳಗಿನ ಫೈಲ್‌ಗಳನ್ನು ಅವುಗಳ ಸರಿಯಾದ ಫೋಲ್ಡರ್ ರಚನೆಯೊಂದಿಗೆ repository ಗೆ Upload ಮಾಡಿ. ಮುಖ್ಯ ರಚನೆ: public/index.html, netlify/functions/availability.mjs, package.json, netlify.toml.
4) Netlify Dashboard > Add new project > Import an existing project > GitHub ಆಯ್ಕೆ ಮಾಡಿ, ಆ repository ಆಯ್ಕೆಮಾಡಿ.
5) Deploy ಆದ ನಂತರ Netlify > Project configuration > Environment variables ನಲ್ಲಿ ADMIN_PASSWORD ಎಂಬ ಹೆಸರಿನ variable ಸೇರಿಸಿ. Value ಆಗಿ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಹೊಸ ಬಲವಾದ password ಇಡಿ. ಹಿಂದಿನ ಚಿಕ್ಕ password ಬಳಸಬೇಡಿ.
6) Save ಮಾಡಿದ ನಂತರ Deploys > Trigger deploy > Deploy site ಆಯ್ಕೆಮಾಡಿ.
7) Deploy ಯಶಸ್ವಿಯಾದ ಮೇಲೆ Website ತೆರೆದು Admin login ಪರೀಕ್ಷಿಸಿ.

ಮುಖ್ಯ: ZIP ಅನ್ನು ಈಗಿನ live site ಮೇಲೆ ನೇರವಾಗಿ Drag-and-drop ಮಾಡಿದರೆ Functions build ಆಗುವುದಿಲ್ಲ. GitHub repository ಮೂಲಕ Netlify ಗೆ ಸಂಪರ್ಕಿಸಬೇಕು; ಆಗ npm dependency ಮತ್ತು Netlify Function deploy ಆಗುತ್ತವೆ.

Security: Admin password ಅನ್ನು HTML ನಲ್ಲಿ ಇಟ್ಟಿಲ್ಲ. ಅದನ್ನು Netlify Environment Variables ನಲ್ಲಿ ಮಾತ್ರ ಇಡಬೇಕು. Password ಅನ್ನು ChatGPT ಅಥವಾ ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.
