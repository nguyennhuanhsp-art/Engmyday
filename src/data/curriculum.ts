export type SkillKey = 'listening' | 'speaking' | 'reading' | 'writing';

export interface ListeningExercise {
  id: string;
  prompt: string;
  audioText: string;
  options: string[];
  correct: number;
  hint: string;
}

export interface SpeakingExercise {
  id: string;
  prompt: string;
  question?: string;
  targetSentence: string;
  phonetic: string;
  meaning: string;
  hint: string;
}

export interface ReadingExercise {
  id: string;
  passage: string;
  vocab: { word: string; meaning: string }[];
  prompt: string;
  options: string[];
  correct: number;
  hint: string;
}

export interface WritingExercise {
  id: string;
  mode: 'order' | 'free';
  prompt: string;
  words?: string[];
  answer?: string;
  sampleAnswer?: string;
  hint: string;
}

export interface LevelData {
  id: number;
  title: string;
  cefr: string;
  subtitle: string;
  avatarVariant: 'noob' | 'explorer' | 'knight' | 'builder' | 'dj' | 'master';
  rewardPet: { id: string; name: string };
  listening: ListeningExercise[];
  speaking: SpeakingExercise[];
  reading: ReadingExercise[];
  writing: WritingExercise[];
}

export const SKILLS_META: {
  key: SkillKey;
  title: string;
  viTitle: string;
  desc: string;
  color: string;
  emoji: string;
}[] = [
  {
    key: 'listening',
    title: 'Listening',
    viTitle: 'Nghe hiểu',
    desc: 'Nghe giọng bản xứ & bắt ý chính',
    color: '#0ea5e9',
    emoji: '🎧',
  },
  {
    key: 'speaking',
    title: 'Speaking',
    viTitle: 'Luyện nói AI',
    desc: 'Phát âm & phản xạ có AI chấm lỗi',
    color: '#ec4899',
    emoji: '🎙️',
  },
  {
    key: 'reading',
    title: 'Reading',
    viTitle: 'Đọc hiểu',
    desc: 'Đọc đoạn văn & học từ vựng ngữ cảnh',
    color: '#f59e0b',
    emoji: '📖',
  },
  {
    key: 'writing',
    title: 'Writing',
    viTitle: 'Luyện viết AI',
    desc: 'Ghép câu & viết tự do có AI sửa lỗi',
    color: '#65a30d',
    emoji: '✍️',
  },
];

export const CURRICULUM: LevelData[] = [
  {
    id: 1,
    title: 'Level 1 • Starter',
    cefr: 'A1',
    subtitle: 'Chào hỏi, giới thiệu bản thân, từ vựng & câu đơn cơ bản',
    avatarVariant: 'noob',
    rewardPet: { id: 'bloxcat', name: 'BloxCat' },
    listening: [
      {
        id: 'l1-1',
        prompt: 'Nghe câu chào và chọn nghĩa tiếng Việt đúng:',
        audioText: 'Hello! My name is Alex. Nice to meet you.',
        options: [
          'Xin chào! Tên mình là Alex. Rất vui được gặp bạn.',
          'Tạm biệt! Hẹn gặp lại bạn vào ngày mai.',
          'Xin lỗi, thư viện ở đâu vậy?',
          'Mình thích ăn táo và uống sữa.',
        ],
        correct: 0,
        hint: 'Chú ý cụm "My name is..." và "Nice to meet you".',
      },
      {
        id: 'l1-2',
        prompt: 'Nghe câu hỏi và chọn câu trả lời phù hợp:',
        audioText: 'How many brothers do you have?',
        options: [
          'I am fine, thank you.',
          'I have two brothers.',
          'It is blue.',
          'At seven o clock.',
        ],
        correct: 1,
        hint: '"How many" dùng để hỏi số lượng.',
      },
      {
        id: 'l1-3',
        prompt: 'Nghe và chọn đúng đồ vật được nhắc tới:',
        audioText: 'Please put your notebook on the desk.',
        options: ['Cái ghế', 'Quyển vở', 'Cửa sổ', 'Đôi giày'],
        correct: 1,
        hint: 'Từ khóa là "notebook".',
      },
    ],
    speaking: [
      {
        id: 's1-1',
        prompt: 'Đọc to câu chào hỏi sau để AI kiểm tra phát âm:',
        targetSentence: 'Hello, nice to meet you!',
        phonetic: '/həˈloʊ naɪs tuː miːt juː/',
        meaning: 'Xin chào, rất vui được gặp bạn!',
        hint: 'Nhấn rõ từ "Hello" và "meet".',
      },
      {
        id: 's1-2',
        prompt: 'Giới thiệu tên và nơi bạn sống:',
        question: 'Where are you from?',
        targetSentence: 'I am from Vietnam.',
        phonetic: '/aɪ æm frʌm ˌviːətˈnæm/',
        meaning: 'Tôi đến từ Việt Nam.',
        hint: 'Đọc rõ âm /m/ ở cuối từ "from".',
      },
      {
        id: 's1-3',
        prompt: 'Nói câu bày tỏ sở thích đơn giản:',
        targetSentence: 'I like playing games and reading books.',
        phonetic: '/aɪ laɪk ˈpleɪɪŋ ɡeɪmz ænd ˈriːdɪŋ bʊks/',
        meaning: 'Tôi thích chơi game và đọc sách.',
        hint: 'Chú ý đuôi -ing và âm /s/ ở cuối "books".',
      },
    ],
    reading: [
      {
        id: 'r1-1',
        passage: 'Tom has a small yellow dog. Every morning, they walk in the sunny park together.',
        vocab: [
          { word: 'small', meaning: 'nhỏ bé' },
          { word: 'sunny', meaning: 'có nắng' },
          { word: 'together', meaning: 'cùng nhau' },
        ],
        prompt: 'Tom và chú chó đi đâu vào mỗi buổi sáng?',
        options: ['Đi ra công viên', 'Đi đến trường', 'Ở trong bếp', 'Đi siêu thị'],
        correct: 0,
        hint: 'Tìm cụm từ chỉ địa điểm "in the ...".',
      },
      {
        id: 'r1-2',
        passage: 'Anna loves fruit. Her favorite snack is a fresh red apple after lunch.',
        vocab: [
          { word: 'favorite', meaning: 'yêu thích nhất' },
          { word: 'fresh', meaning: 'tươi ngon' },
        ],
        prompt: 'Món ăn nhẹ yêu thích của Anna là gì?',
        options: ['Bánh mì', 'Quả táo đỏ', 'Kem sô-cô-la', 'Nước cam'],
        correct: 1,
        hint: 'Xem cụm "fresh red apple".',
      },
      {
        id: 'r1-3',
        passage: 'My room is clean and bright. There is a blue lamp next to my bed.',
        vocab: [
          { word: 'clean', meaning: 'sạch sẽ' },
          { word: 'bright', meaning: 'sáng sủa' },
          { word: 'lamp', meaning: 'đèn bàn' },
        ],
        prompt: 'Cái đèn màu xanh nằm ở đâu?',
        options: ['Trên mái nhà', 'Cạnh giường ngủ', 'Ngoài vườn', 'Trong tủ lạnh'],
        correct: 1,
        hint: '"next to my bed" nghĩa là bên cạnh giường.',
      },
    ],
    writing: [
      {
        id: 'w1-1',
        mode: 'order',
        prompt: 'Sắp xếp các từ thành câu giới thiệu đúng:',
        words: ['is', 'My', 'Linh', 'name'],
        answer: 'My name is Linh',
        hint: 'Chủ ngữ "My name" đứng đầu câu.',
      },
      {
        id: 'w1-2',
        mode: 'order',
        prompt: 'Ghép các từ sau thành câu hoàn chỉnh:',
        words: ['English', 'every', 'study', 'I', 'day'],
        answer: 'I study English every day',
        hint: 'Chủ ngữ + động từ + tân ngữ + thời gian.',
      },
      {
        id: 'w1-3',
        mode: 'free',
        prompt: 'Viết 1–2 câu tiếng Anh tự giới thiệu tên và sở thích của bạn (AI sẽ chấm & sửa lỗi):',
        sampleAnswer: 'My name is Minh. I like listening to music and playing soccer.',
        hint: 'Gợi ý: My name is... I like...',
      },
    ],
  },
  {
    id: 2,
    title: 'Level 2 • Elementary',
    cefr: 'A2',
    subtitle: 'Thói quen hàng ngày, hỏi đường, mua sắm & thì quá khứ đơn',
    avatarVariant: 'explorer',
    rewardPet: { id: 'bloxpup', name: 'BloxPup' },
    listening: [
      {
        id: 'l2-1',
        prompt: 'Nghe đoạn chỉ đường và chọn hướng đi đúng:',
        audioText: 'Go straight ahead and turn left at the coffee shop.',
        options: [
          'Đi thẳng rồi rẽ trái ở quán cà phê.',
          'Rẽ phải ngay lập tức rồi quay lại.',
          'Quán cà phê nằm phía sau bệnh viện.',
          'Đi bộ 10 phút qua cây cầu.',
        ],
        correct: 0,
        hint: '"Go straight" = đi thẳng, "turn left" = rẽ trái.',
      },
      {
        id: 'l2-2',
        prompt: 'Nghe câu nói về cuối tuần trước:',
        audioText: 'Yesterday, I visited my grandparents and cooked dinner with them.',
        options: [
          'Hôm qua tôi đi xem phim một mình.',
          'Hôm qua tôi thăm ông bà và nấu bữa tối cùng họ.',
          'Ngày mai tôi sẽ đi du lịch.',
          'Tuần trước tôi bị ốm ở nhà.',
        ],
        correct: 1,
        hint: 'Chú ý động từ quá khứ "visited" và "cooked".',
      },
      {
        id: 'l2-3',
        prompt: 'Nghe câu hỏi trong cửa hàng:',
        audioText: 'Excuse me, how much does this blue jacket cost?',
        options: [
          'Hỏi đường ra bến xe buýt',
          'Hỏi giá chiếc áo khoác màu xanh',
          'Hỏi giờ mở cửa của cửa hàng',
          'Đổi trả đôi giày bị chật',
        ],
        correct: 1,
        hint: '"How much does ... cost?" dùng để hỏi giá tiền.',
      },
    ],
    speaking: [
      {
        id: 's2-1',
        prompt: 'Luyện nói câu hỏi giá khi mua sắm:',
        targetSentence: 'Excuse me, how much is this T-shirt?',
        phonetic: '/ɪkˈskjuːz miː haʊ mʌtʃ ɪz ðɪs ˈtiːʃɜːrt/',
        meaning: 'Xin lỗi, chiếc áo phông này giá bao nhiêu ạ?',
        hint: 'Lên giọng nhẹ ở cuối câu hỏi Yes/No hoặc giữ ngữ điệu lịch sự.',
      },
      {
        id: 's2-2',
        prompt: 'Kể lại một việc bạn đã làm hôm qua:',
        question: 'What did you do yesterday?',
        targetSentence: 'Yesterday I watched a funny movie with my friend.',
        phonetic: '/ˈjestərdeɪ aɪ wɑːtʃt ə ˈfʌni ˈmuːvi wɪð maɪ frend/',
        meaning: 'Hôm qua tôi đã xem một bộ phim hài với bạn.',
        hint: 'Đuôi -ed trong "watched" phát âm là /t/.',
      },
      {
        id: 's2-3',
        prompt: 'Nói về thói quen buổi sáng của bạn:',
        targetSentence: 'I usually wake up at six thirty and eat breakfast.',
        phonetic: '/aɪ ˈjuːʒuəli weɪk ʌp æt sɪks ˈθɜːrti.../',
        meaning: 'Tôi thường thức dậy lúc 6 giờ 30 và ăn sáng.',
        hint: 'Nối âm nhẹ "wake up".',
      },
    ],
    reading: [
      {
        id: 'r2-1',
        passage: 'Last Sunday, Leo took the bus to the city museum. He saw old dinosaur bones and bought a cool postcard.',
        vocab: [
          { word: 'museum', meaning: 'bảo tàng' },
          { word: 'dinosaur', meaning: 'khủng long' },
          { word: 'postcard', meaning: 'bưu thiếp' },
        ],
        prompt: 'Leo đã mua gì ở bảo tàng?',
        options: ['Một quyển sách dày', 'Một tấm bưu thiếp đẹp', 'Một chiếc mũ', 'Một vé xem phim'],
        correct: 1,
        hint: 'Tìm động từ "bought" (quá khứ của buy).',
      },
      {
        id: 'r2-2',
        passage: 'The weather is cloudy this morning, so Mia brings her umbrella before leaving home.',
        vocab: [
          { word: 'cloudy', meaning: 'nhiều mây' },
          { word: 'umbrella', meaning: 'cái ô / dù' },
        ],
        prompt: 'Tại sao Mia mang theo ô?',
        options: ['Vì trời rất nóng', 'Vì buổi sáng trời nhiều mây', 'Vì cô ấy đi bơi', 'Vì ô bị hỏng'],
        correct: 1,
        hint: 'Xem mệnh đề trước từ "so".',
      },
      {
        id: 'r2-3',
        passage: 'Our school library opens at 7:30 AM and closes at 5:00 PM from Monday to Friday.',
        vocab: [
          { word: 'opens', meaning: 'mở cửa' },
          { word: 'closes', meaning: 'đóng cửa' },
        ],
        prompt: 'Thư viện đóng cửa lúc mấy giờ?',
        options: ['7:30 sáng', '12:00 trưa', '5:00 chiều', '9:00 tối'],
        correct: 2,
        hint: 'Đọc kỹ phần "closes at...".',
      },
    ],
    writing: [
      {
        id: 'w2-1',
        mode: 'order',
        prompt: 'Sắp xếp thành câu ở thì quá khứ đơn:',
        words: ['went', 'beach', 'We', 'to', 'the', 'yesterday'],
        answer: 'We went to the beach yesterday',
        hint: 'We + went + to the beach + yesterday.',
      },
      {
        id: 'w2-2',
        mode: 'free',
        prompt: 'Viết 2 câu tiếng Anh kể về thói quen buổi sáng của bạn (dùng thì hiện tại đơn):',
        sampleAnswer: 'I always brush my teeth at seven o clock. Then I drink a glass of milk.',
        hint: 'Gợi ý: I usually / always ... at ...',
      },
      {
        id: 'w2-3',
        mode: 'free',
        prompt: 'Viết 1–2 câu kể về việc bạn đã làm cuối tuần vừa rồi (dùng thì quá khứ đơn):',
        sampleAnswer: 'Last weekend, I played badminton with my cousin and ate pizza.',
        hint: 'Nhớ chia động từ ở quá khứ (played, went, ate, saw...).',
      },
    ],
  },
  {
    id: 3,
    title: 'Level 3 • Pre-Intermediate',
    cefr: 'B1-',
    subtitle: 'Giao tiếp công việc/học tập, đưa lời khuyên, so sánh & kể chuyện',
    avatarVariant: 'knight',
    rewardPet: { id: 'bloxdragon', name: 'BloxDragon' },
    listening: [
      {
        id: 'l3-1',
        prompt: 'Nghe lời khuyên và chọn ý đúng:',
        audioText: 'You should take a short break if you feel tired after staring at the screen.',
        options: [
          'Bạn nên nghỉ giải lao một chút nếu thấy mệt khi nhìn màn hình.',
          'Bạn nên làm việc liên tục 5 tiếng không nghỉ.',
          'Màn hình máy tính bị hỏng rồi.',
          'Hãy tắt đèn khi ra khỏi phòng.',
        ],
        correct: 0,
        hint: '"take a short break" = nghỉ giải lao ngắn.',
      },
      {
        id: 'l3-2',
        prompt: 'Nghe thông báo và chọn thời gian mới của cuộc họp:',
        audioText: 'The team meeting has been moved from Tuesday morning to Thursday afternoon.',
        options: ['Sáng thứ Ba', 'Chiều thứ Năm', 'Sáng thứ Sáu', 'Chiều thứ Hai'],
        correct: 1,
        hint: '"moved from ... to ..." = chuyển từ ... sang ...',
      },
      {
        id: 'l3-3',
        prompt: 'Nghe câu so sánh và chọn nhận xét đúng:',
        audioText: 'Learning with interactive games is much more enjoyable than memorizing long word lists.',
        options: [
          'Học qua game tương tác thú vị hơn nhiều so với học vẹt danh sách từ dài.',
          'Học vẹt danh sách từ nhanh hơn học qua game.',
          'Game tương tác không giúp ích cho việc học.',
          'Cả hai cách đều nhàm chán như nhau.',
        ],
        correct: 0,
        hint: '"more enjoyable than" = thú vị hơn.',
      },
    ],
    speaking: [
      {
        id: 's3-1',
        prompt: 'Đưa ra lời khuyên cho bạn khi bạn bị cảm nhẹ:',
        targetSentence: 'You should drink warm water and get enough sleep tonight.',
        phonetic: '/juː ʃʊd drɪŋk wɔːrm ˈwɔːtər ænd ɡet ɪˈnʌf sliːp təˈnaɪt/',
        meaning: 'Bạn nên uống nước ấm và ngủ đủ giấc tối nay.',
        hint: 'Phát âm rõ "enough" /ɪˈnʌf/.',
      },
      {
        id: 's3-2',
        prompt: 'Chia sẻ kế hoạch tương lai gần:',
        question: 'What are your plans for next month?',
        targetSentence: 'I am going to practice speaking English for fifteen minutes every day.',
        phonetic: '/aɪ æm ˈɡoʊɪŋ tuː ˈpræktɪs ˈspiːkɪŋ ˈɪŋɡlɪʃ.../',
        meaning: 'Tôi dự định luyện nói tiếng Anh 15 phút mỗi ngày.',
        hint: 'Dùng cấu trúc "be going to" trôi chảy.',
      },
      {
        id: 's3-3',
        prompt: 'Nêu lý do bạn thích học tiếng Anh:',
        targetSentence: 'Speaking English well helps me connect with people around the world.',
        phonetic: '/ˈspiːkɪŋ ˈɪŋɡlɪʃ wel helps miː kəˈnekt.../',
        meaning: 'Nói tiếng Anh tốt giúp tôi kết nối với mọi người khắp thế giới.',
        hint: 'Nhấn mạnh "connect" và "around the world".',
      },
    ],
    reading: [
      {
        id: 'r3-1',
        passage: 'Remote work gives employees more flexibility, yet it also requires strong self-discipline to stay focused at home.',
        vocab: [
          { word: 'flexibility', meaning: 'sự linh hoạt' },
          { word: 'self-discipline', meaning: 'tính kỷ luật tự giác' },
        ],
        prompt: 'Làm việc từ xa đòi hỏi điều gì để giữ tập trung?',
        options: ['Nhiều cuộc họp hơn', 'Tính kỷ luật tự giác cao', 'Văn phòng lớn hơn', 'Không cần internet'],
        correct: 1,
        hint: 'Tìm cụm sau "requires".',
      },
      {
        id: 'r3-2',
        passage: 'Even ten minutes of daily reading can expand your vocabulary and improve your writing style naturally over time.',
        vocab: [
          { word: 'expand', meaning: 'mở rộng' },
          { word: 'improve', meaning: 'cải thiện' },
        ],
        prompt: 'Lợi ích của việc đọc 10 phút mỗi ngày là gì?',
        options: [
          'Mở rộng vốn từ và cải thiện cách viết',
          'Giúp ngủ ngon hơn ngay lập tức',
          'Chỉ giúp kỹ năng nghe',
          'Không có tác dụng gì',
        ],
        correct: 0,
        hint: 'Xem cụm "expand your vocabulary and improve...".',
      },
      {
        id: 'r3-3',
        passage: 'Before booking a flight, travelers should compare ticket prices and check baggage rules carefully.',
        vocab: [
          { word: 'compare', meaning: 'so sánh' },
          { word: 'baggage', meaning: 'hành lý' },
        ],
        prompt: 'Hành khách nên làm gì trước khi đặt vé máy bay?',
        options: [
          'Đến sân bay trước 1 ngày',
          'So sánh giá vé và kiểm tra quy định hành lý',
          'Mua vali mới ngay lập tức',
          'Hủy chuyến đi',
        ],
        correct: 1,
        hint: 'Chú ý hai động từ "compare" và "check".',
      },
    ],
    writing: [
      {
        id: 'w3-1',
        mode: 'order',
        prompt: 'Sắp xếp thành câu đưa ra lời khuyên:',
        words: ['should', 'more', 'You', 'vegetables', 'eat', 'fresh'],
        answer: 'You should eat more fresh vegetables',
        hint: 'You should + V nguyên mẫu + tân ngữ.',
      },
      {
        id: 'w3-2',
        mode: 'free',
        prompt: 'Viết 2 câu tiếng Anh đưa lời khuyên cho một người bạn muốn học giỏi tiếng Anh hơn:',
        sampleAnswer: 'You should listen to English podcasts every morning. Also, try to speak without worrying about mistakes.',
        hint: 'Dùng "You should...", "Try to...".',
      },
      {
        id: 'w3-3',
        mode: 'free',
        prompt: 'Viết 2–3 câu so sánh việc học online và học trực tiếp trên lớp:',
        sampleAnswer: 'Studying online is more convenient because we can learn anywhere. However, classroom learning is livelier.',
        hint: 'Dùng cấu trúc so sánh hơn (more convenient, easier...) và từ nối (However, Because).',
      },
    ],
  },
  {
    id: 4,
    title: 'Level 4 • Intermediate',
    cefr: 'B1+',
    subtitle: 'Trình bày quan điểm, câu điều kiện, đọc tin tức & viết email chuyên nghiệp',
    avatarVariant: 'builder',
    rewardPet: { id: 'bloxbot', name: 'BloxBot' },
    listening: [
      {
        id: 'l4-1',
        prompt: 'Nghe câu điều kiện và chọn kết quả đúng:',
        audioText: 'If we invest more time in clean energy, our cities will become much healthier.',
        options: [
          'Thành phố sẽ trở nên trong lành/khỏe mạnh hơn.',
          'Giá điện sẽ tăng gấp đôi ngay lập tức.',
          'Mọi người sẽ ngừng đi bộ.',
          'Không có thay đổi nào xảy ra.',
        ],
        correct: 0,
        hint: 'Mệnh đề chính: "our cities will become much healthier".',
      },
      {
        id: 'l4-2',
        prompt: 'Nghe đoạn email thoại và xác định mục đích:',
        audioText: 'I am writing to confirm our partnership meeting scheduled for Friday at ten AM.',
        options: [
          'Hủy hợp đồng hợp tác',
          'Xác nhận lịch họp hợp tác vào 10h sáng thứ Sáu',
          'Phàn nàn về chất lượng sản phẩm',
          'Xin nghỉ phép tuần tới',
        ],
        correct: 1,
        hint: '"confirm our partnership meeting" = xác nhận cuộc họp hợp tác.',
      },
      {
        id: 'l4-3',
        prompt: 'Nghe ý kiến thảo luận và chọn thái độ của người nói:',
        audioText: 'Although the new software seemed complicated at first, it actually saved us hours of manual work.',
        options: [
          'Rất thất vọng vì phần mềm quá khó dùng',
          'Hài lòng vì phần mềm giúp tiết kiệm nhiều giờ làm thủ công',
          'Muốn quay lại làm việc trên giấy',
          'Không quan tâm đến phần mềm mới',
        ],
        correct: 1,
        hint: 'Chú ý vế sau "Although...": "saved us hours of manual work".',
      },
    ],
    speaking: [
      {
        id: 's4-1',
        prompt: 'Nêu quan điểm cá nhân về công nghệ trong giáo dục:',
        targetSentence: 'In my opinion, AI tools can personalize learning and give instant feedback.',
        phonetic: '/ɪn maɪ əˈpɪnjən eɪ aɪ tuːlz kæn ˈpɜːrsənəlaɪz ˈlɜːrnɪŋ.../',
        meaning: 'Theo tôi, công cụ AI có thể cá nhân hóa việc học và phản hồi tức thì.',
        hint: 'Nhấn rõ "personalize" và "instant feedback".',
      },
      {
        id: 's4-2',
        prompt: 'Trả lời câu hỏi giả định (Conditional Type 2):',
        question: 'If you had a free month, what would you do?',
        targetSentence: 'If I had a free month, I would travel to Japan and learn photography.',
        phonetic: '/ɪf aɪ hæd ə friː mʌnθ aɪ wʊd ˈtrævəl.../',
        meaning: 'Nếu có 1 tháng rảnh, tôi sẽ du lịch Nhật Bản và học nhiếp ảnh.',
        hint: 'Giữ nhịp ngắt nhẹ sau mệnh đề "If...".',
      },
      {
        id: 's4-3',
        prompt: 'Luyện câu giao tiếp lịch sự trong công việc:',
        targetSentence: 'Could you please clarify the deadline for this project?',
        phonetic: '/kʊd juː pliːz ˈklærəfaɪ ðə ˈdedlaɪn.../',
        meaning: 'Bạn vui lòng làm rõ hạn chót của dự án này được không?',
        hint: 'Phát âm rõ "clarify" và "deadline".',
      },
    ],
    reading: [
      {
        id: 'r4-1',
        passage: 'Cities around the world are adding more bike lanes to reduce traffic congestion and encourage eco-friendly commuting.',
        vocab: [
          { word: 'congestion', meaning: 'tắc nghẽn giao thông' },
          { word: 'eco-friendly', meaning: 'thân thiện môi trường' },
          { word: 'commuting', meaning: 'việc đi lại hàng ngày' },
        ],
        prompt: 'Mục đích chính của việc mở thêm làn đường cho xe đạp là gì?',
        options: [
          'Tăng doanh thu bán ô tô',
          'Giảm kẹt xe và khuyến khích đi lại xanh',
          'Cấm người đi bộ ra đường',
          'Thu hẹp vỉa hè',
        ],
        correct: 1,
        hint: 'Tìm cụm sau "to reduce ... and encourage ...".',
      },
      {
        id: 'r4-2',
        passage: 'Effective teamwork depends not only on individual talent, but also on transparent communication and mutual respect.',
        vocab: [
          { word: 'transparent', meaning: 'minh bạch, rõ ràng' },
          { word: 'mutual respect', meaning: 'sự tôn trọng lẫn nhau' },
        ],
        prompt: 'Theo đoạn văn, làm việc nhóm hiệu quả phụ thuộc vào điều gì?',
        options: [
          'Chỉ cần một người giỏi nhất',
          'Tài năng cá nhân, giao tiếp minh bạch và tôn trọng lẫn nhau',
          'Làm việc độc lập hoàn toàn',
          'Họp càng nhiều càng tốt',
        ],
        correct: 1,
        hint: 'Chú ý cấu trúc "not only ... but also ...".',
      },
      {
        id: 'r4-3',
        passage: 'Consumers today increasingly prefer brands that demonstrate genuine commitment to sustainability rather than empty slogans.',
        vocab: [
          { word: 'sustainability', meaning: 'tính bền vững' },
          { word: 'genuine', meaning: 'chân thật, thực chất' },
        ],
        prompt: 'Người tiêu dùng hiện nay ưa chuộng thương hiệu như thế nào?',
        options: [
          'Thương hiệu chỉ chạy quảng cáo khẩu hiệu suông',
          'Thương hiệu cam kết thực chất về phát triển bền vững',
          'Thương hiệu có giá rẻ nhất bất chấp chất lượng',
          'Thương hiệu không có website',
        ],
        correct: 1,
        hint: 'Xem cụm "genuine commitment to sustainability".',
      },
    ],
    writing: [
      {
        id: 'w4-1',
        mode: 'order',
        prompt: 'Sắp xếp thành câu điều kiện loại 2:',
        words: ['more', 'would', 'I', 'had', 'time,', 'If', 'I', 'read'],
        answer: 'If I had more time, I would read',
        hint: 'If + S + V2/ed, S + would + V.',
      },
      {
        id: 'w4-2',
        mode: 'free',
        prompt: 'Viết một đoạn ngắn (2–3 câu) bằng tiếng Anh đề xuất ý tưởng bảo vệ môi trường ở nơi bạn sống:',
        sampleAnswer: 'If our neighborhood placed more recycling bins on every street, people would sort their waste easily. We should also plant more trees.',
        hint: 'Thử dùng câu điều kiện "If..." hoặc "We should...".',
      },
      {
        id: 'w4-3',
        mode: 'free',
        prompt: 'Viết 2 câu mở đầu một email chuyên nghiệp để hỏi thông tin về khóa học / dự án:',
        sampleAnswer: 'Dear Ms. Lan, I am writing to inquire about the upcoming English workshop. Could you please share the schedule and registration details?',
        hint: 'Dùng "I am writing to..." và "Could you please...".',
      },
    ],
  },
  {
    id: 5,
    title: 'Level 5 • Upper-Intermediate',
    cefr: 'B2',
    subtitle: 'Tranh luận sâu, đọc phân tích học thuật & viết bài luận lập luận chặt chẽ',
    avatarVariant: 'dj',
    rewardPet: { id: 'bloxfox', name: 'BloxFox' },
    listening: [
      {
        id: 'l5-1',
        prompt: 'Nghe nhận định về thói quen số và chọn tóm tắt chính xác:',
        audioText: 'While constant notifications boost short-term responsiveness, they severely fragment our deep focus.',
        options: [
          'Thông báo liên tục giúp phản hồi nhanh nhưng làm phân mảnh sự tập trung sâu.',
          'Thông báo điện thoại giúp tăng cường trí nhớ dài hạn.',
          'Mọi người nên bật thông báo 24/7 để làm việc hiệu quả hơn.',
          'Không ai sử dụng điện thoại khi làm việc.',
        ],
        correct: 0,
        hint: '"fragment our deep focus" = làm phân mảnh sự tập trung sâu.',
      },
      {
        id: 'l5-2',
        prompt: 'Nghe đoạn phỏng vấn và chọn bài học được rút ra:',
        audioText: 'Failure is rarely a dead end; more often, it serves as valuable data for your next iteration.',
        options: [
          'Thất bại là dấu chấm hết không thể sửa chữa.',
          'Thất bại thường là dữ liệu quý giá cho lần cải tiến tiếp theo.',
          'Thành công chỉ đến nhờ may mắn.',
          'Không nên thử nghiệm ý tưởng mới.',
        ],
        correct: 1,
        hint: '"valuable data for your next iteration" = dữ liệu quý cho lần thử tiếp theo.',
      },
      {
        id: 'l5-3',
        prompt: 'Nghe câu nói về kinh tế sáng tạo:',
        audioText: 'Automation will undoubtedly reshape routine tasks, placing a higher premium on human empathy and creativity.',
        options: [
          'Tự động hóa sẽ thay thế hoàn toàn sự sáng tạo của con người.',
          'Tự động hóa làm tăng giá trị của sự thấu cảm và sáng tạo ở con người.',
          'Các công việc lặp lại sẽ tăng lên gấp đôi.',
          'Sự thấu cảm không còn quan trọng nữa.',
        ],
        correct: 1,
        hint: '"placing a higher premium on..." = đề cao giá trị của...',
      },
    ],
    speaking: [
      {
        id: 's5-1',
        prompt: 'Trình bày lập luận cân bằng (Balanced argument):',
        targetSentence: 'On the one hand, social media accelerates information sharing; on the other hand, it can spread misinformation.',
        phonetic: '/ɑːn ðə wʌn hænd... ɑːn ði ˈʌðər hænd.../',
        meaning: 'Một mặt mạng xã hội tăng tốc chia sẻ thông tin; mặt khác nó có thể lan truyền tin sai lệch.',
        hint: 'Ngắt nhịp rõ ràng ở dấu chấm phẩy.',
      },
      {
        id: 's5-2',
        prompt: 'Nêu giải pháp cho vấn đề quá tải thông tin:',
        targetSentence: 'To avoid burnout, we must establish clear boundaries between work and personal life.',
        phonetic: '/tuː əˈvɔɪd ˈbɜːrnaʊt wiː mʌst ɪˈstæblɪʃ klɪr ˈbaʊndəriz.../',
        meaning: 'Để tránh kiệt sức, chúng ta phải thiết lập ranh giới rõ ràng giữa công việc và đời sống cá nhân.',
        hint: 'Phát âm chuẩn "boundaries" /ˈbaʊndəriz/.',
      },
      {
        id: 's5-3',
        prompt: 'Diễn đạt sự đồng thuận có điều kiện:',
        targetSentence: 'I completely agree with your point, provided that we also consider the long-term cost.',
        phonetic: '/aɪ kəmˈpliːtli əˈɡriː... prəˈvaɪdɪd ðæt.../',
        meaning: 'Tôi hoàn toàn đồng ý với quan điểm của bạn, miễn là chúng ta cân nhắc thêm chi phí dài hạn.',
        hint: '"provided that" = miễn là / với điều kiện là.',
      },
    ],
    reading: [
      {
        id: 'r5-1',
        passage: 'Cognitive scientists argue that deliberate practice—focusing specifically on areas of weakness—outperforms passive repetition.',
        vocab: [
          { word: 'deliberate practice', meaning: 'luyện tập có chủ đích' },
          { word: 'outperforms', meaning: 'vượt trội hơn' },
        ],
        prompt: 'Điểm cốt lõi của "deliberate practice" là gì?',
        options: [
          'Lặp lại thụ động những gì đã biết rõ',
          'Tập trung sửa đúng vào những điểm yếu của bản thân',
          'Học thật nhanh mà không cần kiểm tra lỗi',
          'Chỉ học khi có cảm hứng',
        ],
        correct: 1,
        hint: 'Đọc phần giải thích nằm giữa hai dấu gạch ngang.',
      },
      {
        id: 'r5-2',
        passage: 'Urban planners are embracing the "15-minute city" concept, ensuring essential services remain within a short walk or bike ride.',
        vocab: [
          { word: 'embracing', meaning: 'đón nhận, áp dụng' },
          { word: 'essential services', meaning: 'dịch vụ thiết yếu' },
        ],
        prompt: 'Mô hình "thành phố 15 phút" hướng tới điều gì?',
        options: [
          'Mọi dịch vụ thiết yếu đều ở gần, dễ tiếp cận bằng đi bộ/xe đạp',
          'Xây đường cao tốc xuyên trung tâm',
          'Đóng cửa mọi cửa hàng sau 15 phút',
          'Giảm số lượng công viên',
        ],
        correct: 0,
        hint: 'Xem cụm "within a short walk or bike ride".',
      },
      {
        id: 'r5-3',
        passage: 'While bilingualism was once thought to confuse young learners, modern research confirms it strengthens executive brain functions.',
        vocab: [
          { word: 'bilingualism', meaning: 'khả năng song ngữ' },
          { word: 'executive functions', meaning: 'chức năng điều hành não bộ' },
        ],
        prompt: 'Nghiên cứu hiện đại khẳng định gì về việc học song ngữ?',
        options: [
          'Gây rối loạn ngôn ngữ lâu dài',
          'Giúp củng cố chức năng điều hành của não bộ',
          'Chỉ phù hợp với người trên 30 tuổi',
          'Làm chậm khả năng đọc',
        ],
        correct: 1,
        hint: 'Tìm động từ "confirms" ở vế sau.',
      },
    ],
    writing: [
      {
        id: 'w5-1',
        mode: 'order',
        prompt: 'Sắp xếp thành câu học thuật chuẩn xác:',
        words: ['essential', 'Critical', 'is', 'in', 'thinking', 'era', 'digital', 'the'],
        answer: 'Critical thinking is essential in the digital era',
        hint: 'Critical thinking + is essential + in the digital era.',
      },
      {
        id: 'w5-2',
        mode: 'free',
        prompt: 'Viết 3 câu lập luận nêu tác động tích cực hoặc tiêu cực của AI trong giáo dục (dùng từ nối như Furthermore, However, Consequently):',
        sampleAnswer: 'AI tutors provide immediate feedback, which helps students correct mistakes quickly. However, over-reliance on AI may weaken independent problem-solving skills. Consequently, teachers should guide learners on how to use AI responsibly.',
        hint: 'Cố gắng sử dụng ít nhất 1 mệnh đề quan hệ hoặc từ nối học thuật.',
      },
      {
        id: 'w5-3',
        mode: 'free',
        prompt: 'Viết 2–3 câu tóm tắt quan điểm của bạn về chủ đề "Work-life balance in modern cities":',
        sampleAnswer: 'Achieving work-life balance has become increasingly challenging due to always-on digital culture. Nevertheless, prioritizing rest actually boosts long-term productivity.',
        hint: 'Thử dùng cấu trúc V-ing làm chủ ngữ (Achieving..., Prioritizing...).',
      },
    ],
  },
  {
    id: 6,
    title: 'Level 6 • Master',
    cefr: 'C1–C2',
    subtitle: 'Diễn đạt tinh tế như người bản xứ, đọc phê bình & viết sắc bén',
    avatarVariant: 'master',
    rewardPet: { id: 'bloxowl', name: 'BloxOwl' },
    listening: [
      {
        id: 'l6-1',
        prompt: 'Nghe nhận xét chuyên sâu và xác định hàm ý:',
        audioText: 'The proposal looks compelling on paper, yet its underlying assumptions warrant rigorous scrutiny.',
        options: [
          'Đề xuất nghe hấp dẫn nhưng các giả định nền tảng cần được thẩm định kỹ lưỡng.',
          'Đề xuất hoàn hảo và nên duyệt ngay không cần xem xét.',
          'Đề xuất bị viết sai chính tả hoàn toàn.',
          'Không ai hiểu nội dung đề xuất.',
        ],
        correct: 0,
        hint: '"warrant rigorous scrutiny" = đòi hỏi sự xem xét/thẩm định kỹ lưỡng.',
      },
      {
        id: 'l6-2',
        prompt: 'Nghe thành ngữ / diễn đạt bản xứ và chọn nghĩa đúng:',
        audioText: 'Rather than reinventing the wheel, we should adapt proven frameworks to our local context.',
        options: [
          'Thay vì làm lại từ đầu những thứ đã có, hãy điều chỉnh mô hình hiệu quả cho phù hợp bối cảnh.',
          'Chúng ta cần thiết kế lại bánh xe ô tô.',
          'Không nên áp dụng bất kỳ kinh nghiệm nào từ bên ngoài.',
          'Bối cảnh địa phương không quan trọng.',
        ],
        correct: 0,
        hint: '"reinventing the wheel" = tốn công làm lại thứ đã có sẵn.',
      },
      {
        id: 'l6-3',
        prompt: 'Nghe phát biểu lãnh đạo và chọn thông điệp cốt lõi:',
        audioText: 'True resilience is not the absence of disruption, but the agility to pivot without losing sight of core values.',
        options: [
          'Bản lĩnh thực sự là sự linh hoạt chuyển hướng khi biến động mà vẫn giữ vững giá trị cốt lõi.',
          'Bản lĩnh là không bao giờ gặp bất kỳ khó khăn nào.',
          'Cần thay đổi giá trị cốt lõi mỗi tuần.',
          'Tránh mọi sự thay đổi bằng mọi giá.',
        ],
        correct: 0,
        hint: '"agility to pivot" = sự nhanh nhạy để xoay chuyển.',
      },
    ],
    speaking: [
      {
        id: 's6-1',
        prompt: 'Luyện phát biểu với cấu trúc đảo ngữ nhấn mạnh (Inversion):',
        targetSentence: 'Not only does reading broaden our perspective, but it also sharpens our empathy.',
        phonetic: '/nɑːt ˈoʊnli dʌz ˈriːdɪŋ ˈbrɔːdn aʊər pərˈspektɪv.../',
        meaning: 'Việc đọc không chỉ mở rộng góc nhìn mà còn mài giũa sự thấu cảm của chúng ta.',
        hint: 'Chú ý ngữ điệu nhấn vào "Not only does...".',
      },
      {
        id: 's6-2',
        prompt: 'Phản biện lịch sự trong cuộc họp cấp cao:',
        targetSentence: 'I see the merit in that approach; however, we ought to weigh the unintended consequences.',
        phonetic: '/aɪ siː ðə ˈmerɪt ɪn ðæt əˈproʊtʃ.../',
        meaning: 'Tôi thấy ưu điểm của cách tiếp cận đó; tuy nhiên ta cần cân nhắc các hệ quả ngoài ý muốn.',
        hint: 'Phát âm chuẩn "merit" và "unintended".',
      },
      {
        id: 's6-3',
        prompt: 'Tổng kết tầm nhìn dự án:',
        targetSentence: 'Ultimately, sustainable innovation hinges on cultivating curiosity across every level.',
        phonetic: '/ˈʌltɪmətli səˈsteɪnəbl ˌɪnəˈveɪʃn ˈhɪndʒɪz ɑːn.../',
        meaning: 'Suy cho cùng, đổi mới bền vững phụ thuộc vào việc nuôi dưỡng sự tò mò ở mọi cấp độ.',
        hint: '"hinges on" = phụ thuộc vào / xoay quanh.',
      },
    ],
    reading: [
      {
        id: 'r6-1',
        passage: 'Paradoxically, an abundance of choice can induce decision paralysis, leaving consumers less satisfied than when presented with fewer, curated options.',
        vocab: [
          { word: 'Paradoxically', meaning: 'nghịch lý thay' },
          { word: 'decision paralysis', meaning: 'tê liệt quyết định (khó chọn)' },
          { word: 'curated', meaning: 'được tuyển chọn kỹ' },
        ],
        prompt: 'Nghịch lý được nêu trong đoạn văn là gì?',
        options: [
          'Quá nhiều lựa chọn đôi khi khiến người dùng khó quyết định và kém hài lòng hơn',
          'Càng ít lựa chọn người dùng càng không bao giờ mua hàng',
          'Người tiêu dùng luôn thích danh sách 1000 sản phẩm',
          'Việc tuyển chọn sản phẩm làm tăng giá thành',
        ],
        correct: 0,
        hint: 'Xem cụm "less satisfied than when presented with fewer, curated options".',
      },
      {
        id: 'r6-2',
        passage: 'Cross-disciplinary collaboration often sparks breakthroughs precisely because outsiders challenge entrenched assumptions taken for granted by specialists.',
        vocab: [
          { word: 'Cross-disciplinary', meaning: 'liên ngành' },
          { word: 'entrenched', meaning: 'ăn sâu, cố hữu' },
        ],
        prompt: 'Vì sao hợp tác liên ngành dễ tạo ra đột phá?',
        options: [
          'Vì người ngoài ngành dám đặt câu hỏi với những giả định cố hữu của chuyên gia',
          'Vì không ai cần kiến thức chuyên môn',
          'Vì chi phí nghiên cứu luôn bằng không',
          'Vì các chuyên gia luôn đồng ý với nhau',
        ],
        correct: 0,
        hint: 'Đọc mệnh đề sau "precisely because".',
      },
      {
        id: 'r6-3',
        passage: 'Nuanced communication requires sensitivity to subtext—recognizing not merely what is articulated, but also what remains deliberately unsaid.',
        vocab: [
          { word: 'Nuanced', meaning: 'tinh tế, có sắc thái' },
          { word: 'subtext', meaning: 'hàm ý ẩn sau lời nói' },
        ],
        prompt: 'Giao tiếp tinh tế đòi hỏi khả năng gì?',
        options: [
          'Chỉ nghe nghĩa đen từng từ',
          'Nhận biết cả hàm ý lẫn những điều cố tình không nói ra',
          'Nói càng nhanh càng tốt',
          'Tránh mọi cuộc đối thoại phức tạp',
        ],
        correct: 1,
        hint: 'Chú ý cụm "not merely what is articulated, but also what remains deliberately unsaid".',
      },
    ],
    writing: [
      {
        id: 'w6-1',
        mode: 'order',
        prompt: 'Sắp xếp thành câu đảo ngữ C1–C2 chuẩn xác:',
        words: ['have', 'Rarely', 'seen', 'such', 'I', 'dedication', 'remarkable'],
        answer: 'Rarely have I seen such remarkable dedication',
        hint: 'Rarely + trợ động từ + S + V + O.',
      },
      {
        id: 'w6-2',
        mode: 'free',
        prompt: 'Viết 3–4 câu bình luận bằng tiếng Anh về chủ đề "Technology: A double-edged sword" (dùng ít nhất 1 cấu trúc nâng cao như Not only..., Paradoxically, hoặc Mệnh đề phân từ):',
        sampleAnswer: 'Paradoxically, while hyper-connectivity promises closer human bonds, it often deepens feelings of isolation. Not only does algorithmic curation narrow our worldview, but it also erodes our attention span. Navigating this landscape therefore demands intentional digital minimalism.',
        hint: 'AI sẽ đánh giá từ vựng học thuật, cấu trúc câu và sửa lỗi diễn đạt tự nhiên.',
      },
      {
        id: 'w6-3',
        mode: 'free',
        prompt: 'Viết một đoạn ngắn (3 câu) đề xuất chiến lược học ngoại ngữ bền vững cho người bận rộn:',
        sampleAnswer: 'Sustainable language mastery hinges on consistency rather than sporadic marathon sessions. By integrating micro-habits into daily routines, busy professionals can steadily internalize complex expressions without experiencing burnout.',
        hint: 'Thử dùng collocations như "hinges on", "micro-habits", "internalize".',
      },
    ],
  },
];
