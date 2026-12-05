// Google Maps share embeds for the main stops in the Russian Classic Programme.
// Google calculates the driving directions. Day 8 is a stay at the lake.
// The full embed follows the same day order and merges adjacent duplicate stops.
// Google routes as far as the junction for Arabel. The plateau track is on OpenStreetMap.
export const classicProgramGoogleOverviewQuery =
  'origin=mfe&pb=!1m90!4m89!3e0!4m1!2z0JzQtdC20LTRg9C90LDRgNC-0LTQvdGL0Lkg0LDRjdGA0L7Qv9C-0YDRgiDQnNCw0L3QsNGBLCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m3!3m2!1d42.56237!2d74.48271!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JHQsNGI0L3RjyDQkdGD0YDQsNC90LAsINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.59876!2d75.81402!4m1!2z0KfQvtC70L_QvtC9LdCQ0YLQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.77201!2d77.47367!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.37278!2d78.61183!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.33492!2d78.24153!4m3!3m2!1d42.3306!2d78.23973!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.01047!2d77.6138!4m3!3m2!1d41.8386!2d77.75601!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.15662!2d77.35418!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.2132!2d75.7541!4m3!3m2!1d41.9143!2d75.42118!4m3!3m2!1d41.88359!2d75.3444!4m3!3m2!1d41.73312!2d75.42895!4m3!3m2!1d41.84022!2d75.74156!4m3!3m2!1d42.31846!2d75.89258!4m3!3m2!1d42.67604!2d75.89268!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JzQtdC20LTRg9C90LDRgNC-0LTQvdGL0Lkg0LDRjdGA0L7Qv9C-0YDRgiDQnNCw0L3QsNGBLCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!3m1!1sru!5m1!1sru';

export const classicProgramGoogleDays = [
  {
    day: 1,
    points: ['Аэропорт «Манас»', 'Бишкек', 'Ала-Арча', 'Бишкек'],
    query:
      'origin=mfe&pb=!1m12!4m11!3e0!4m1!2z0JzQtdC20LTRg9C90LDRgNC-0LTQvdGL0Lkg0LDRjdGA0L7Qv9C-0YDRgiDQnNCw0L3QsNGBLCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m3!3m2!1d42.56237!2d74.48271!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!3m1!1sru!5m1!1sru',
  },
  {
    day: 2,
    points: ['Бишкек', 'Башня Бурана', 'Конорчек, начало тропы', 'Чолпон-Ата'],
    query:
      'origin=mfe&pb=!1m12!4m11!3e0!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JHQsNGI0L3RjyDQkdGD0YDQsNC90LAsINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.59876!2d75.81402!4m1!2z0KfQvtC70L_QvtC9LdCQ0YLQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!3m1!1sru!5m1!1sru',
  },
  {
    day: 3,
    points: ['Чолпон-Ата', 'Ущелье Чон-Ак-Суу', 'Каракол'],
    query:
      'origin=mfe&pb=!1m10!4m9!3e0!4m1!2z0KfQvtC70L_QvtC9LdCQ0YLQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.77201!2d77.47367!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!3m1!1sru!5m1!1sru',
  },
  {
    day: 4,
    points: ['Каракол', 'Алтын-Арашан', 'Каракол'],
    query:
      'origin=mfe&pb=!1m10!4m9!3e0!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.37278!2d78.61183!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!3m1!1sru!5m1!1sru',
  },
  {
    day: 5,
    points: ['Каракол', 'Джеты-Огуз', 'Курорт Джеты-Огуз', 'Тамга'],
    query:
      'origin=mfe&pb=!1m14!4m13!3e0!4m1!2z0JrQsNGA0LDQutC-0LssINCa0YvRgNCz0YvQt9GB0YLQsNC9!4m3!3m2!1d42.33492!2d78.24153!4m3!3m2!1d42.3306!2d78.23973!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!3m1!1sru!5m1!1sru',
  },
  {
    day: 6,
    points: [
      'Тамга',
      'Барскоон, начало тропы к водопадам',
      'Плато Арабель',
      'Тамга',
      'Каньон «Сказка»',
      'Тамга',
    ],
    query:
      'origin=mfe&pb=!1m20!4m19!3e0!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.01047!2d77.6138!4m3!3m2!1d41.8386!2d77.75601!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.15662!2d77.35418!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!3m1!1sru!5m1!1sru',
  },
  {
    day: 7,
    points: ['Тамга', 'Кочкор', 'Перевал Калмак-Ашуу', 'Сон-Куль, район ночёвки'],
    query:
      'origin=mfe&pb=!1m16!4m15!3e0!4m1!2z0KLQsNC80LPQsCwg0JrRi9GA0LPRi9C30YHRgtCw0L0!4m3!3m2!1d42.2132!2d75.7541!4m3!3m2!1d41.9143!2d75.42118!4m3!3m2!1d41.88359!2d75.3444!3m1!1sru!5m1!1sru',
  },
  {
    day: 8,
    points: ['Сон-Куль'],
    query:
      'origin=mfe&pb=!1m3!2m1!1z0KHQvtC9LdCa0YPQu9GMLCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!6i9!3m1!1sru!5m1!1sru',
  },
  {
    day: 9,
    points: [
      'Сон-Куль, район ночёвки',
      'Тескей-Торпок (33 попугая)',
      'Перевал Долон',
      'Орто-Токойское водохранилище',
      'Боомское ущелье',
      'Бишкек',
    ],
    query:
      'origin=mfe&pb=!1m24!4m23!3e0!4m3!3m2!1d41.88359!2d75.3444!4m3!3m2!1d41.73312!2d75.42895!4m3!3m2!1d41.84022!2d75.74156!4m3!3m2!1d42.31846!2d75.89258!4m3!3m2!1d42.67604!2d75.89268!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!3m1!1sru!5m1!1sru',
  },
  {
    day: 10,
    points: ['Бишкек', 'Аэропорт «Манас»'],
    query:
      'origin=mfe&pb=!1m6!4m5!3e0!4m1!2z0JHQuNGI0LrQtdC6LCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!4m1!2z0JzQtdC20LTRg9C90LDRgNC-0LTQvdGL0Lkg0LDRjdGA0L7Qv9C-0YDRgiDQnNCw0L3QsNGBLCDQmtGL0YDQs9GL0LfRgdGC0LDQvQ!3m1!1sru!5m1!1sru',
  },
];
