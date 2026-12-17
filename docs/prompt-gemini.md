# Prompt Gemini untuk gambar senaman

Aplikasi kini menggunakan watak 3D. Prompt ini hanya perlu jika anda mahu gambar untuk sesuatu senaman.
Gambar Bicep Curl yang sudah siap ada dalam `docs/exercise-pictures/`.

1. Lampirkan gambar watak asal (lelaki berdiri tanpa dumbbell) pada **setiap** prompt, supaya muka dan bajunya kekal sama.
2. Salin satu prompt dan hantar.
3. Semak jari, bilangan dumbbell, postur dan otot yang merah. Jika satu perkara silap, minta: `Keep everything the same. Only fix ...`
4. Simpan dengan nama fail yang diberi, kemudian hantar gambar itu kepada Claude untuk dipasang. Boleh hantar beberapa sekali.

## Dumbbell

### 1. Hammer Curl

Nama fail: `hammer-curl`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a HAMMER CURL, at the top of the movement. He stands tall, elbows close to his ribs, forearms raised. His palms face each other and his thumbs point up, so each dumbbell is held upright like a hammer.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: three-quarter front view at chest height.

Highlight only the BICEPS on the front of both upper arms, and the FOREARMS. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 2. Overhead Tricep Extension

Nama fail: `overhead-tricep-extension`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing an OVERHEAD TRICEP EXTENSION, at the bottom of the movement. He stands tall with both elbows pointing up beside his head, forearms bent behind his head, both hands holding the same single dumbbell vertically behind his neck. His back is not arched.

There is exactly one black hexagonal dumbbell in the image.

Camera: three-quarter view from behind and the side, at shoulder height.

Highlight only the TRICEPS on the back of both upper arms. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 3. Tricep Kickback

Nama fail: `tricep-kickback`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a TRICEP KICKBACK, at the end of the movement. Knees slightly bent, torso leaning forward about 45 degrees with a flat back, upper arms held close to his sides and parallel to his torso, both elbows straight so the forearms extend behind him.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: side view at waist height.

Highlight only the TRICEPS on the back of the upper arms. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 4. Shoulder Press

Nama fail: `shoulder-press`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SHOULDER PRESS, at the top of the movement. He stands tall with both arms pressed overhead, elbows almost straight, palms facing forward, dumbbells level above his shoulders.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: straight front view at chest height.

Highlight only the FRONT SHOULDERS (front deltoids) on both sides. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 5. Lateral Raise

Nama fail: `lateral-raise`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a LATERAL RAISE, at the top of the movement. He stands tall with both arms raised out to the sides at shoulder height, elbows slightly bent, palms facing down.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: straight front view at chest height. The camera is further back so both arms fit.

Highlight only the SHOULDERS (front and side deltoids) on both sides. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 6. Front Raise

Nama fail: `front-raise`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a FRONT RAISE, at the top of the movement. He stands tall with both arms raised straight in front of him at shoulder height, shoulder-width apart, palms facing down.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: three-quarter side view at chest height, so the raised arms are clearly visible.

Highlight only the FRONT SHOULDERS (front deltoids). Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 7. Reverse Fly

Nama fail: `reverse-fly`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a REVERSE FLY, at the top of the movement. Knees slightly bent, torso leaning far forward from the hips with a flat back, both arms opened out to the sides at shoulder height, elbows slightly bent.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: three-quarter view from behind, at chest height.

Highlight only the REAR SHOULDERS (rear deltoids) on both sides. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 8. Bent-over Row

Nama fail: `bent-over-row`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a BENT-OVER ROW, at the top of the movement. Knees slightly bent, torso leaning forward about 45 degrees with a flat back, both dumbbells pulled up to his waist, elbows bent close to his body and pointing behind him.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: three-quarter view from behind and the side, at waist height.

Highlight only the UPPER BACK (lats and rhomboids). The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 9. Single-arm Row

Nama fail: `single-arm-row`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SINGLE-ARM ROW, at the top of the movement. He leans forward with a flat back, left hand resting on the seat of a plain sturdy black chair, both feet on the floor. His right hand pulls the dumbbell to his right hip, right elbow pointing up behind him.

There is exactly one black hexagonal dumbbell in the image. It is in his right hand.

Camera: three-quarter view from behind, on his right side, at waist height.

Highlight only the UPPER BACK on the right side (right lat and rhomboids). The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 10. Romanian Deadlift

Nama fail: `romanian-deadlift`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a ROMANIAN DEADLIFT, at the bottom of the movement. Feet hip-width apart, knees only slightly bent, hips pushed far back, flat back leaning forward, arms hanging straight down, dumbbells close to his legs just below the knees.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: side view at waist height.

Highlight only the HAMSTRINGS on the back of the thighs, and the LOWER BACK. The glow is visible on the clothes over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 11. Floor Press

Nama fail: `floor-press`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a FLOOR PRESS, at the top of the movement. He lies on his back on the floor, knees bent, feet flat. Both arms are straight up above his chest, palms facing his feet.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the CHEST (both pectorals). The glow is visible on the shirt over the chest. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 12. Floor Fly

Nama fail: `floor-fly`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a FLOOR FLY, at the open position of the movement. He lies on his back on the floor, knees bent, feet flat. Both arms are opened out to the sides in a wide arc, elbows slightly bent, palms facing up, upper arms just touching the floor.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: raised view from in front of his feet, looking down at him, so both arms fit.

Highlight only the CHEST (both pectorals). The glow is visible on the shirt over the chest. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 13. Squeeze Press

Nama fail: `squeeze-press`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SQUEEZE PRESS, at the top of the movement. He lies on his back on the floor, knees bent, feet flat. Both arms are extended above his chest and the two dumbbells are pressed firmly against each other, palms facing each other.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the CHEST (both pectorals). The glow is visible on the shirt over the chest. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 14. Weighted Crunch

Nama fail: `weighted-crunch`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a WEIGHTED CRUNCH, at the top of the movement. He lies on his back, knees bent, feet flat on the floor, head and shoulder blades lifted slightly off the floor, lower back still on the floor. Both hands hold one dumbbell against his chest.

There is exactly one black hexagonal dumbbell in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the ABS (front of the stomach). The glow is visible on the shirt over the abs. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 15. Russian Twist

Nama fail: `russian-twist`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a RUSSIAN TWIST, at the twisted position of the movement. He sits on the floor, knees bent, heels lightly on the floor, torso leaning back slightly with a straight back. His torso is rotated to his left and both hands hold one dumbbell beside his left hip.

There is exactly one black hexagonal dumbbell in the image.

Camera: three-quarter front view, slightly above him.

Highlight only the OBLIQUES on both sides of the waist. The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 16. Goblet Squat

Nama fail: `goblet-squat`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a GOBLET SQUAT, at the bottom of the movement. Feet shoulder-width apart and flat, toes turned out slightly, thighs parallel to the floor, knees in line with the toes, chest up. Both hands hold one dumbbell vertically against his chest.

There is exactly one black hexagonal dumbbell in the image.

Camera: three-quarter front view at chest height.

Highlight only the QUADRICEPS on the front of the thighs, and the GLUTES. The glow is visible on the shorts over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 17. Backward Lunge

Nama fail: `backward-lunge`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a BACKWARD LUNGE, at the bottom of the movement. His left foot is flat in front, right leg stepped back on the ball of the foot. Both knees are bent about 90 degrees, the back knee is just above the floor, the front knee is above the ankle, torso upright, arms hanging at his sides.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: side view at waist height.

Highlight only the QUADRICEPS, HAMSTRINGS and GLUTES. The glow is visible on the shorts over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 18. Calf Raise

Nama fail: `calf-raise`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a CALF RAISE, at the top of the movement. He stands tall on the balls of both feet with his heels lifted as high as possible, knees straight, arms hanging at his sides.

He holds exactly two black hexagonal dumbbells, one in each hand.

Camera: three-quarter view from behind at knee height, full body visible.

Highlight only the CALVES on the back of both lower legs. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body and all equipment inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

## Tanpa alatan

### 19. Close-grip Push-up

Nama fail: `close-grip-push-up`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a CLOSE-GRIP PUSH-UP, at the bottom of the movement. Hands on the floor slightly closer than shoulder width, elbows bent and tucked close to his ribs, chest just above the floor, body in one straight line from head to heels, on his toes.

He uses no equipment. There are no dumbbells in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the TRICEPS on the back of both upper arms. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 20. Plank Up-down

Nama fail: `plank-up-down`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a PLANK UP-DOWN, at the middle of the movement. He is in a plank on his toes with a straight body. His left forearm is flat on the floor with the elbow under the shoulder, while his right hand is flat on the floor with the right arm partly bent, about to push up.

He uses no equipment. There are no dumbbells in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the TRICEPS on the back of the upper arms, and the ABS. The glow is visible on the shirt over the abs. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 21. Pike Push-up

Nama fail: `pike-push-up`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a PIKE PUSH-UP, at the bottom of the movement. Hands and toes on the floor, hips raised high so his body forms an upside-down V, legs almost straight, elbows bent, the top of his head close to the floor between and slightly in front of his hands.

He uses no equipment. There are no dumbbells in the image.

Camera: side view at waist height.

Highlight only the SHOULDERS (front deltoids). Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 22. Shoulder Tap

Nama fail: `shoulder-tap`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SHOULDER TAP, at the middle of the movement. He is in a high plank with a straight body and feet shoulder-width apart. His left arm is straight with the hand flat on the floor, and his right hand touches his left shoulder. Hips stay level.

He uses no equipment. There are no dumbbells in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the FRONT SHOULDERS (front deltoids), and the ABS. The glow is visible on the shirt over the abs. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 23. Superman

Nama fail: `superman`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SUPERMAN, at the top of the movement. He lies face down on the floor. Both straight arms reach forward, and his arms, chest and both straight legs are lifted slightly off the floor together. Only his stomach and hips touch the floor. He looks down at the floor.

He uses no equipment. There are no dumbbells in the image.

Camera: raised three-quarter view from the side and behind, so the body is foreshortened and the back is visible.

Highlight only the LOWER BACK. The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 24. Reverse Snow Angel

Nama fail: `reverse-snow-angel`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a REVERSE SNOW ANGEL, at the middle of the movement. He lies face down on the floor, chest lifted slightly, legs resting on the floor. Both straight arms are out to the sides at shoulder height, just above the floor, palms facing down. He looks down at the floor.

He uses no equipment. There are no dumbbells in the image.

Camera: raised view from behind his feet, looking down at his back, so both arms fit.

Highlight only the UPPER BACK, and the REAR SHOULDERS (rear deltoids). The glow is visible on the shirt over the back. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 25. Push-up

Nama fail: `push-up`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a PUSH-UP, at the bottom of the movement. Hands on the floor slightly wider than his shoulders, elbows bent and pointing diagonally back, chest just above the floor, body in one straight line from head to heels, on his toes.

He uses no equipment. There are no dumbbells in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the CHEST (both pectorals). The glow is visible on the shirt over the chest. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 26. Wide Push-up

Nama fail: `wide-push-up`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a WIDE PUSH-UP, at the bottom of the movement. Hands on the floor much wider than his shoulders, elbows bent about 90 degrees and pointing outwards, chest just above the floor, body in one straight line, on his toes.

He uses no equipment. There are no dumbbells in the image.

Camera: low front view with a slight angle, close to floor height, so both wide hands fit.

Highlight only the CHEST (both pectorals). The glow is visible on the shirt over the chest. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 27. Plank

Nama fail: `plank`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a PLANK, at the held position. Both forearms are flat on the floor with the elbows directly under the shoulders, body in one straight line from head to heels, on his toes, hips neither raised nor sagging.

He uses no equipment. There are no dumbbells in the image.

Camera: low three-quarter view from the front and side, close to floor height, so the body is foreshortened.

Highlight only the ABS (front of the stomach). The glow is visible on the shirt over the abs. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 28. Bicycle Crunch

Nama fail: `bicycle-crunch`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a BICYCLE CRUNCH, at the twisted position of the movement. He lies on his back with his hands lightly behind his head and shoulder blades off the floor. His right elbow meets his bent left knee, while his right leg is stretched straight out, just above the floor.

He uses no equipment. There are no dumbbells in the image.

Camera: raised three-quarter view, looking down at him on the floor.

Highlight only the ABS and OBLIQUES. The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 29. Side Plank

Nama fail: `side-plank`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SIDE PLANK, at the held position. He is on his left side, left forearm flat on the floor with the elbow directly under the shoulder, hips lifted, feet stacked, body in one straight line. His right hand rests on his right hip. He faces the camera.

He uses no equipment. There are no dumbbells in the image.

Camera: three-quarter front view, low and slightly from the feet, so the body is foreshortened.

Highlight only the OBLIQUES on the side of the waist. The glow is visible on the shirt over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 30. Squat

Nama fail: `bodyweight-squat`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a BODYWEIGHT SQUAT, at the bottom of the movement. Feet shoulder-width apart and flat, hips pushed back, thighs parallel to the floor, knees in line with the toes, chest up, both arms stretched straight forward for balance.

He uses no equipment. There are no dumbbells in the image.

Camera: three-quarter front view at chest height.

Highlight only the QUADRICEPS on the front of the thighs, and the GLUTES. The glow is visible on the shorts over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 31. Glute Bridge

Nama fail: `glute-bridge`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a GLUTE BRIDGE, at the top of the movement. He lies with his shoulders and head on the floor, knees bent, feet flat, arms on the floor at his sides. His hips are lifted so his body forms a straight line from shoulders to knees.

He uses no equipment. There are no dumbbells in the image.

Camera: side view with a slight angle, close to floor height.

Highlight only the GLUTES. The glow is visible on the shorts over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

### 32. Side Lunge

Nama fail: `side-lunge`

```text
Use the man in the attached image. Keep exactly the same face, hair, body, clothes, shoes, lighting style and dark background.

Show him performing a SIDE LUNGE, at the bottom of the movement. His left leg has stepped wide to the side with the knee bent and hips pushed back. His right leg is straight, both feet are flat with toes forward, chest up, hands together in front of his chest.

He uses no equipment. There are no dumbbells in the image.

Camera: straight front view at chest height.

Highlight only the QUADRICEPS and GLUTES of the bent left leg. The glow is visible on the shorts over these muscles. Use a soft glowing red (#FB4B3B) that follows the real muscle shape and fades gently at the edges. Keep everything else in its natural colour.

Safe, correct exercise form. Anatomically correct body, with two arms, two legs and five fingers on each hand. Keep the whole body inside the central 60% of the image width, with empty dark background on the left and right. Move the camera further back if needed. Landscape 4:3. One person only. No text, no arrows, no watermark.
```

