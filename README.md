# 中华古诗词学习库（raywit.com 全站归档）

Полный структурированный архив китайской классической поэзии и прозы с [raywit.com](http://www.raywit.com/) для изучения: с оригиналом, пиньинем (`拼`), построчным и полным переводом (`译`), примечаниями (`注`), анализом (`赏`) и аудиозаписями.

## Статистика библиотеки

- **Произведений**: **913** (в `Poems_all/poems/`, без дублей)
- **Авторов**: **255** (карточки с биографиями в `Poems_all/authors/`)
- **Эпох / династий**: **16** (в хронологическом порядке)
- **Учебных подборок**: **6** (в `Poems_all/collections/`)
- **Тематических и школьных тегов**: **37** (в `Poems_all/themes/`)
- **Аудиофайлов** (отдельно в `Poems_all/audio/`): **913** чтений (`Poems_all/audio/recitation/`) + **93** пений (`Poems_all/audio/songs/`)

## Структура папок

```text
Poems/
├── README.md                 # Главный навигатор
└── Poems_all/
    ├── poems/                # Канонические .md файлы стихов: <Эпоха>/<Автор>/<Название>.md
    ├── collections/          # Учебные подборки (唐诗三百首, 宋词三百首, 小学生必背 и др.)
    ├── themes/               # Указатели по темам (边塞, 送别, 山水田园...) и классам
    ├── authors/              # Карточки поэтов с биографией и списком произведений
    └── audio/                # Все аудиофайлы отдельно от .md
        ├── recitation/       # Озвучка / чтение (朗读)
        └── songs/            # Пение / распев (唱诵)
```

## Учебные подборки（合集）

| Подборка | Кол-во |
|---|---:|
| [小学生必背古诗词（Обязательная школьная программа）](Poems_all/collections/01_%E5%B0%8F%E5%AD%A6%E7%94%9F%E5%BF%85%E8%83%8C%E5%8F%A4%E8%AF%97%E8%AF%8D.md) | 94 |
| [唐诗三百首（300 стихотворений эпохи Тан）](Poems_all/collections/02_%E5%94%90%E8%AF%97%E4%B8%89%E7%99%BE%E9%A6%96.md) | 302 |
| [宋词三百首（300 цы эпохи Сун）](Poems_all/collections/03_%E5%AE%8B%E8%AF%8D%E4%B8%89%E7%99%BE%E9%A6%96.md) | 289 |
| [古诗十九首（Девятнадцать древних стихотворений）](Poems_all/collections/04_%E5%8F%A4%E8%AF%97%E5%8D%81%E4%B9%9D%E9%A6%96.md) | 19 |
| [小古文100篇（100 коротких текстов вэньянь）](Poems_all/collections/05_%E5%B0%8F%E5%8F%A4%E6%96%87100%E7%AF%87.md) | 116 |
| [蒙学教育（Классические тексты для начинающих）](Poems_all/collections/06_%E8%92%99%E5%AD%A6%E6%95%99%E8%82%B2.md) | 9 |

## По эпохам в хронологическом порядке（按朝代）

| Папка | Эпоха | Произведений |
|---|---|---:|
| [`Poems_all/poems/01_先秦_Доциньская/`](Poems_all/poems/01_%E5%85%88%E7%A7%A6_%D0%94%D0%BE%D1%86%D0%B8%D0%BD%D1%8C%D1%81%D0%BA%D0%B0%D1%8F) | Доциньская эпоха (先秦) | 21 |
| [`Poems_all/poems/02_秦_Цинь/`](Poems_all/poems/02_%E7%A7%A6_%D0%A6%D0%B8%D0%BD%D1%8C) | Династия Цинь (秦) | 1 |
| [`Poems_all/poems/03_汉_Хань/`](Poems_all/poems/03_%E6%B1%89_%D0%A5%D0%B0%D0%BD%D1%8C) | Династия Хань (汉) | 37 |
| [`Poems_all/poems/04_三国_Троецарствие/`](Poems_all/poems/04_%E4%B8%89%E5%9B%BD_%D0%A2%D1%80%D0%BE%D0%B5%D1%86%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B8%D0%B5) | Эпоха Троецарствия (三国) | 1 |
| [`Poems_all/poems/05_西晋_Западная_Цзинь/`](Poems_all/poems/05_%E8%A5%BF%E6%99%8B_%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%B0%D1%8F_%D0%A6%D0%B7%D0%B8%D0%BD%D1%8C) | Западная Цзинь (西晋) | 1 |
| [`Poems_all/poems/06_东晋_Восточная_Цзинь/`](Poems_all/poems/06_%E4%B8%9C%E6%99%8B_%D0%92%D0%BE%D1%81%D1%82%D0%BE%D1%87%D0%BD%D0%B0%D1%8F_%D0%A6%D0%B7%D0%B8%D0%BD%D1%8C) | Восточная Цзинь (东晋) | 5 |
| [`Poems_all/poems/07_南朝_Южные_династии/`](Poems_all/poems/07_%E5%8D%97%E6%9C%9D_%D0%AE%D0%B6%D0%BD%D1%8B%D0%B5_%D0%B4%D0%B8%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D0%B8) | Южные династии (南朝) | 6 |
| [`Poems_all/poems/08_北朝_Северные_династии/`](Poems_all/poems/08_%E5%8C%97%E6%9C%9D_%D0%A1%D0%B5%D0%B2%D0%B5%D1%80%D0%BD%D1%8B%D0%B5_%D0%B4%D0%B8%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D0%B8) | Северные династии (北朝) | 3 |
| [`Poems_all/poems/09_唐_Тан/`](Poems_all/poems/09_%E5%94%90_%D0%A2%D0%B0%D0%BD) | Династия Тан (唐) | 385 |
| [`Poems_all/poems/10_五代_Пять_династий/`](Poems_all/poems/10_%E4%BA%94%E4%BB%A3_%D0%9F%D1%8F%D1%82%D1%8C_%D0%B4%D0%B8%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D0%B9) | Эпоха Пяти династий (五代) | 24 |
| [`Poems_all/poems/11_宋_Сун/`](Poems_all/poems/11_%E5%AE%8B_%D0%A1%D1%83%D0%BD) | Династия Сун (宋) | 290 |
| [`Poems_all/poems/12_元_Юань/`](Poems_all/poems/12_%E5%85%83_%D0%AE%D0%B0%D0%BD%D1%8C) | Династия Юань (元) | 5 |
| [`Poems_all/poems/13_明_Мин/`](Poems_all/poems/13_%E6%98%8E_%D0%9C%D0%B8%D0%BD) | Династия Мин (明) | 6 |
| [`Poems_all/poems/14_清_Цин/`](Poems_all/poems/14_%E6%B8%85_%D0%A6%D0%B8%D0%BD) | Династия Цин (清) | 11 |
| [`Poems_all/poems/15_近代_Новое_время/`](Poems_all/poems/15_%E8%BF%91%E4%BB%A3_%D0%9D%D0%BE%D0%B2%D0%BE%D0%B5_%D0%B2%D1%80%D0%B5%D0%BC%D1%8F) | Новое время (近代) | 1 |
| [`Poems_all/poems/16_古代_Малая_классическая_проза/`](Poems_all/poems/16_%E5%8F%A4%E4%BB%A3_%D0%9C%D0%B0%D0%BB%D0%B0%D1%8F_%D0%BA%D0%BB%D0%B0%D1%81%D1%81%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0%D1%8F_%D0%BF%D1%80%D0%BE%D0%B7%D0%B0) | Малая классическая проза / Древние тексты (古代) | 116 |

## Крупнейшие авторы（主要诗人）

| Автор | Произведений |
|---|---:|
| [小古文](Poems_all/authors/%E5%B0%8F%E5%8F%A4%E6%96%87.md) | 116 |
| [杜甫](Poems_all/authors/%E6%9D%9C%E7%94%AB.md) | 45 |
| [李白](Poems_all/authors/%E6%9D%8E%E7%99%BD.md) | 43 |
| [王维](Poems_all/authors/%E7%8E%8B%E7%BB%B4.md) | 29 |
| [李商隐](Poems_all/authors/%E6%9D%8E%E5%95%86%E9%9A%90.md) | 24 |
| [苏轼](Poems_all/authors/%E8%8B%8F%E8%BD%BC.md) | 23 |
| [萧统](Poems_all/authors/%E8%90%A7%E7%BB%9F.md) | 19 |
| [辛弃疾](Poems_all/authors/%E8%BE%9B%E5%BC%83%E7%96%BE.md) | 17 |
| [李清照](Poems_all/authors/%E6%9D%8E%E6%B8%85%E7%85%A7.md) | 15 |
| [孟浩然](Poems_all/authors/%E5%AD%9F%E6%B5%A9%E7%84%B6.md) | 14 |
| [杜牧](Poems_all/authors/%E6%9D%9C%E7%89%A7.md) | 13 |
| [白居易](Poems_all/authors/%E7%99%BD%E5%B1%85%E6%98%93.md) | 13 |
| [刘禹锡](Poems_all/authors/%E5%88%98%E7%A6%B9%E9%94%A1.md) | 12 |
| [刘长卿](Poems_all/authors/%E5%88%98%E9%95%BF%E5%8D%BF.md) | 12 |
| [周邦彦](Poems_all/authors/%E5%91%A8%E9%82%A6%E5%BD%A6.md) | 12 |
| [陆游](Poems_all/authors/%E9%99%86%E6%B8%B8.md) | 12 |
| [李煜](Poems_all/authors/%E6%9D%8E%E7%85%9C.md) | 10 |
| [欧阳修](Poems_all/authors/%E6%AC%A7%E9%98%B3%E4%BF%AE.md) | 10 |
| [姜夔](Poems_all/authors/%E5%A7%9C%E5%A4%94.md) | 9 |
| [王安石](Poems_all/authors/%E7%8E%8B%E5%AE%89%E7%9F%B3.md) | 9 |
| [王昌龄](Poems_all/authors/%E7%8E%8B%E6%98%8C%E9%BE%84.md) | 9 |
| [秦观](Poems_all/authors/%E7%A7%A6%E8%A7%82.md) | 9 |
| [韩愈](Poems_all/authors/%E9%9F%A9%E6%84%88.md) | 9 |
| [岑参](Poems_all/authors/%E5%B2%91%E5%8F%82.md) | 8 |
| [柳永](Poems_all/authors/%E6%9F%B3%E6%B0%B8.md) | 8 |

## Темы и школьные классы（标签分类）

[唐诗300首 (302)](Poems_all/themes/%E5%94%90%E8%AF%97300%E9%A6%96.md) · [宋词300首 (289)](Poems_all/themes/%E5%AE%8B%E8%AF%8D300%E9%A6%96.md) · [小古文100篇 (116)](Poems_all/themes/%E5%B0%8F%E5%8F%A4%E6%96%87100%E7%AF%87.md) · [七年级上 (22)](Poems_all/themes/%E4%B8%83%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [古诗19首 (19)](Poems_all/themes/%E5%8F%A4%E8%AF%9719%E9%A6%96.md) · [山水田园 (16)](Poems_all/themes/%E5%B1%B1%E6%B0%B4%E7%94%B0%E5%9B%AD.md) · [八年级上 (15)](Poems_all/themes/%E5%85%AB%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [八年级下 (14)](Poems_all/themes/%E5%85%AB%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [九年级下 (13)](Poems_all/themes/%E4%B9%9D%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [七年级下 (11)](Poems_all/themes/%E4%B8%83%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [三年级下 (11)](Poems_all/themes/%E4%B8%89%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [六年级下 (10)](Poems_all/themes/%E5%85%AD%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [六年级上 (9)](Poems_all/themes/%E5%85%AD%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [咏物言志 (9)](Poems_all/themes/%E5%92%8F%E7%89%A9%E8%A8%80%E5%BF%97.md) · [四年级上 (9)](Poems_all/themes/%E5%9B%9B%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [高一下册 (9)](Poems_all/themes/%E9%AB%98%E4%B8%80%E4%B8%8B%E5%86%8C.md) · [五年级下 (8)](Poems_all/themes/%E4%BA%94%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [四年级下 (8)](Poems_all/themes/%E5%9B%9B%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [高三全册 (8)](Poems_all/themes/%E9%AB%98%E4%B8%89%E5%85%A8%E5%86%8C.md) · [三字经 (7)](Poems_all/themes/%E4%B8%89%E5%AD%97%E7%BB%8F.md) · [三年级上 (7)](Poems_all/themes/%E4%B8%89%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [二年级上 (7)](Poems_all/themes/%E4%BA%8C%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [五年级上 (7)](Poems_all/themes/%E4%BA%94%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [高一上册 (7)](Poems_all/themes/%E9%AB%98%E4%B8%80%E4%B8%8A%E5%86%8C.md) · [一年级上 (6)](Poems_all/themes/%E4%B8%80%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [一年级下 (6)](Poems_all/themes/%E4%B8%80%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [二年级下 (6)](Poems_all/themes/%E4%BA%8C%E5%B9%B4%E7%BA%A7%E4%B8%8B.md) · [高二下册 (6)](Poems_all/themes/%E9%AB%98%E4%BA%8C%E4%B8%8B%E5%86%8C.md) · [边塞征战 (5)](Poems_all/themes/%E8%BE%B9%E5%A1%9E%E5%BE%81%E6%88%98.md) · [送别怀人 (5)](Poems_all/themes/%E9%80%81%E5%88%AB%E6%80%80%E4%BA%BA.md) · [高二上册 (4)](Poems_all/themes/%E9%AB%98%E4%BA%8C%E4%B8%8A%E5%86%8C.md) · [九年级上 (3)](Poems_all/themes/%E4%B9%9D%E5%B9%B4%E7%BA%A7%E4%B8%8A.md) · [羁旅思乡 (2)](Poems_all/themes/%E7%BE%81%E6%97%85%E6%80%9D%E4%B9%A1.md) · [千字文 (1)](Poems_all/themes/%E5%8D%83%E5%AD%97%E6%96%87.md) · [咏史怀古 (1)](Poems_all/themes/%E5%92%8F%E5%8F%B2%E6%80%80%E5%8F%A4.md) · [爱情闺怨 (1)](Poems_all/themes/%E7%88%B1%E6%83%85%E9%97%BA%E6%80%A8.md) · [百家姓 (1)](Poems_all/themes/%E7%99%BE%E5%AE%B6%E5%A7%93.md)
