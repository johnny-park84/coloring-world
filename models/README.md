# 3D 모델 넣는 곳

1. `.glb` 파일을 이 폴더에 넣어요. (Sketchfab 등에서 받을 때 "glb" 형식 선택)
2. `models.json`에 한 줄을 추가해요.

```json
[
  { "file": "Fox.glb", "name": "여우" },
  { "file": "내모델.glb", "name": "이름", "flip": true }
]
```

- `name`: 태블릿 도안 목록에 보이는 이름
- `flip`: 모델이 뒤로 걷는다면 `true`로 바꿔요.
- 태블릿과 TV가 같은 폴더를 읽기 때문에, 여기 넣은 모델은 두 화면 모두에서 쓸 수 있어요.

## 들어 있는 모델
- `Fox.glb` — Khronos glTF Sample Assets의 Fox. 모델: PixelMannen (CC0), 뼈대·동작: tomkranis (CC BY 4.0), glTF 변환: @AsoboStudio, @scurest
