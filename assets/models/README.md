# 1대1 상대 차 3D 모델

사용자가 Sketchfab에서 받은 모델을 게임용으로 줄인 파일이에요.
Blender로 엔진 같은 안 보이는 부품을 빼고, 바퀴 4개(`WHEEL_FL/FR/RL/RR`)를 따로 떼었어요.
그다음 폴리곤을 줄이고, Draco 압축과 WebP 텍스처로 한 대 약 0.5MB가 됐어요.

| 파일 | 차 | 차체 색 (게임에서 바꿈) |
|---|---|---|
| gtr.glb | Nissan Skyline GT-R R34 | 베이사이드 블루 |
| gt3.glb | Porsche 911 GT3 RS (991.2) | 실버 |
| chal.glb | Dodge Challenger SRT | 실버 그레이 |
| f40.glb | Ferrari F40 | 로쏘 코르사 빨강 |
| mcl.glb | McLaren 720S | 원래 색(검정) |
| supra.glb | Toyota Supra MK4 | 슈퍼 화이트 (유리는 어둡게) |

supra.glb는 2026-12-09에 바퀴를 다시 나눴어요(바퀴 = 타이어+휠, 나머지 고무·캘리퍼는 `PARTS` 노드, 바퀴 노드 위치 = 타이어 가운데).

원본 출처·라이선스(Sketchfab 페이지 주소, 만든 사람)는 아직 적지 못했어요. 받으면 여기에 적어 주세요.

## h2r.glb (Kawasaki Ninja H2R, 오토바이)
- 사용자가 보낸 Sketchfab glb(22만 면, 텍스처 없음) → Blender 4.0 decimate(큰 부품만) → gltf-transform weld/simplify(0.45)/dedup/prune/draco → 437KB.
- 크기: 길이 x축 약 2.57m(앞 = -x 쪽에 헤드라이트), 높이 y 1.32m. 차체 검정 + 초록 프레임.
- **아직 게임에서 안 씀.** 나중에 오토바이 1대1에서 상대 오토바이로 쓸 예정 (m3dLoad처럼 불러오기).

## cbr.glb (Honda CBR600RR, 오토바이, 2026-11-18)
- 사용자가 보낸 2021 CBR600RR glb(23만 면, 텍스처 49장) → 받침대 삭제, 차체 무늬를 사용자 바이크(무비스타 레이싱 컬러: 파랑·형광 연두·초록 아랫배)로 다시 칠함, 보조 텍스처(노멀 등) 빼고 재질값 직접, simplify·768px webp·draco → 634KB, 5.3만 면.
- 크기: 길이 x축 약 2.07m(앞 = +x), 높이 1.23m. 게임 설정 `M3D.cbr={bike:true,rotY:0}`.
- h2r.glb는 재질이 어두운 거울 금속이라 게임(`M3D.h2r.fix`)에서 검정 광택 페인트로 바꿔 보여 줘요.

## w17.glb (Mercedes W17 2026, F1)
This work is based on "2026 Mercedes W17" (https://sketchfab.com/3d-models/2026-mercedes-w17-b806f1e70aa343219e7158169549b97b) by Dave Love SketchFab (https://sketchfab.com/Tyler_Dave), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). 게임용으로 줄이고 바퀴를 나누고 타이어 글씨를 흰색으로 바꿈.

## rb22.glb (Red Bull RB22 2026, F1)
This work is based on "2026 Redbull RB22" (https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383) by Dave Love SketchFab (https://sketchfab.com/Tyler_Dave), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). 게임용으로 줄이고 바퀴를 나누고 타이어 글씨를 사진처럼 노란색으로 바꿈.

## xcient.glb (트럭 · Hyundai XCIENT 대용, 2026-12-11)
This work is based on "Truck" (https://sketchfab.com/3d-models/truck-eda924f23ba04cd5b1e5160abf2320fa) by ROY (https://sketchfab.com/roy.gearloft.in), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). 사용자가 보낸 zip. 애니메이션 빼고 길이 14m(8x4 박스 트럭), 바퀴 8개 분리(WHEEL_FL/FR/FL2/FR2/RL/RR/RL2/RR2, 반지름 .61), 짐칸 어둡게·캡 파랑, draco 161KB.

## battle.glb (BATTLE CAR, 추격전 모드, 2026-12-11)
사용자가 보낸 USDZ(장갑차). 출처·라이선스 정보가 파일에 없어서 **출처 모름** — 사용자가 원본 출처를 알면 여기에 적어 주세요. 길이 5.0m로 맞추고 앞 +z, 바퀴 4개 분리(WHEEL_FL/FR/RL/RR), 2.3만 면, webp 텍스처, draco 649KB (scratchpad `bc/usd2glb.py` → `f1/build_mcl.mjs`).

## police.glb (경찰차, 추격전 모드 AI, 2026-12-11)
This work is based on "Los Angeles Police Department car" (https://sketchfab.com/3d-models/los-angeles-police-department-car-795fa0620bc44db8afcb06720a4dadd7) by Mateusz Woliński (https://sketchfab.com/jeandiz), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). 사용자가 보낸 zip. 길이 5.2m, 앞 +z, 바퀴 4개 분리, 24만 → 3.4만 면, 경광등 말고는 발광 끔, webp 1024, draco 348KB (scratchpad `pc/build.mjs`).

## demon.glb (TRACK DEMON, 추격전 두 번째 배틀카, 2026-12-12)
This work is based on "Off-Road Dodge Challenger SRT Demon SDC" (https://sketchfab.com/3d-models/off-road-dodge-challenger-srt-demon-sdc-2c2d4cd37cc44de78d2b0a8c3ea4af8b) by SDC PERFORMANCE (https://sketchfab.com/3Duae), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). 사용자가 보낸 zip. 길이 5.1m, 앞 +z, 궤도 바퀴 4개(바퀴 노드 분리 안 함, BODY 하나), 헤드라이트 유리 빨간 발광, 차체 어둡게·금속감 낮춤, 궤도 부품 어둡게, 약 11.9만 면, webp, draco 455KB (scratchpad `f1/build_dm.mjs`).

- 2026-12-12: `police.glb` 바퀴를 노드 4개(`WHEEL_FL/FR/RL/RR`)로 나눔, `demon.glb` 궤도를 도는 바퀴(`WHEEL_T*`)·궤도 띠(`WHEEL_BELT`, uv 추가)·고정 부품(`WHEEL_TRK`)으로 나눔. 원본 모양·출처는 그대로.

## vortex.glb (VORTEX X, 추격전 세 번째 배틀카, 2026-12-12)
사용자가 보낸 USDZ("future_car"), **출처·라이선스 모름**. 길이 5.1m, 앞 +z, 바닥판 뺌, 바퀴 쌍을 노드 4개(`WHEEL_FL/FR/RL/RR`)로 나눔, 차체 색 어둡게, 약 4.6만 면, webp, draco 491KB (scratchpad `fc/usd2glb.py` → `f1/build_mcl.mjs`).

## raptor1.glb · trex1.glb · trex2.glb · shadow.glb (정글 탈출 맵 공룡, 2026-12-12)
사용자가 보낸 USDZ 5개(Sketchfab에서 받은 것으로 보이지만 파일에 작가·라이선스 정보가 없어서 **출처 모름** — 사용자가 원본 출처를 알면 여기에 적어 주세요). 원래 파일 이름: Raptor_Delta(초록 랩터) → `raptor1`, Photogrammetry 랩터(갈색) → `raptor2`, TYRANNO → `trex1`, rexy → `trex2`, 검은 랩터(indoraptor) → `shadow`(게임 안 이름은 지어낸 "검은 랩터 (SHADOW RAPTOR)", 작은 장식 공·상자 뺌). 애니메이션·뼈는 빼고 제자리 자세로 굳힘(scratchpad `jg/usd2gltf.py`, `STATIC=1`), 앞 +z, 발 y=0, 길이 랩터 3.8m·검은 랩터 7m·티라노 12m, simplify·webp·draco(`jg/build.mjs`) 57~417KB. 2026-12-12 랩터 2개는 마릿수를 늘리려고 3.2천 면·텍스처 512로 더 줄임(약 50KB). 달리는 다리는 게임 셰이더(`jgDinoMat`)가 움직임. **2026-12-12 `raptor2.glb`(Photogrammetry 갈색 랩터)는 지움**: 모델 자세가 비틀려 있어서(꼬리가 옆으로 휘고 몸이 기울어짐) 걷는 모습이 이상했음 → 주황 랩터는 `raptor1`을 게임에서 주황으로 칠해 씀(`jgOrange`).

## ptero.glb (정글 탈출 맵 익룡, 2026-12-13)
사용자가 보낸 USDZ "Pterosaur_Quetzalcoatlus"(파일에 작가·라이선스 정보가 없어서 **출처 모름** — 원본 출처를 알면 여기에 적어 주세요). 뼈·애니메이션은 빼고 날개 편 자세로 굳힘(scratchpad `jg/usd2gltf.py STATIC=1`), 원래 세로로 서 있던 모델을 앞 +z·위 +y로 돌림, 날개폭 9.9m. 텍스처 조각이 흩어져 있어 줄이면 색이 깨져서 텍스처 대신 꼭짓점 색으로 구움(`jg/pt/build4.mjs`), 20만 → 1.7만 면, draco 158KB. 날개짓은 게임 셰이더(`jgPtModel`).

## fish1.glb · fish2.glb · grouper.glb · megalodon.glb (심해 추격전 맵 Deep Ocean, 2026-12-14)
사용자가 보낸 USDZ 4개(파일에 작가·라이선스 정보가 없어서 **출처 모름** — 원본 출처를 알면 여기에 적어 주세요). 뼈·애니메이션은 빼고 제자리 자세로 굳힘, 앞 +z. `fish1`·`fish2` = 작은 물고기(교통), `grouper` = 큰 바리(무거운 "트럭" 물고기), `megalodon` = 쫓아오는 메갈로돈(길이 20m, 게임에서 1.6배). 헤엄치는 꼬리·입 벌리기는 게임 셰이더(`jgDinoMat`)가 움직임. draco 39~164KB.
