import type { HourId, LiturgyHourDeck, TvDisplaySettings } from '../types/liturgy';

export const DEFAULT_TV_SETTINGS: TvDisplaySettings = {
  tvTheme: 'sanctuary-dark',
  customBgRgb: { r: 22, g: 34, b: 56 },
  tvFontSize: 'lg',
  tvFontFamily: 'sans',
  screenState: 'live',
  showRoleCues: true,
  parishName: 'Cộng Đoàn Phụng Vụ',
  standbyMessage: 'Xin cộng đoàn giữ thinh lặng và chuẩn bị tâm hồn bước vào giờ kinh',
  season: 'thuong-nien',
};

export const BUILTIN_LITURGY_HOURS: Record<HourId, LiturgyHourDeck> = {
  'kinh-sang': {
    id: 'kinh-sang',
    name: 'Kinh Sáng',
    latinName: 'Laudes Matutinae',
    timeHint: '05:00 – 07:30',
    feastTitle: 'Các Giờ Kinh Phụng Vụ · Kinh Sáng',
    season: 'vong-chay',
    sourceLabel: 'Bản dịch Nhóm Phiên Dịch CGKPV',
    slides: [
      {
        id: 'ks-01',
        section: 'Giáo đầu',
        layout: 'tabular',
        lines: [
          { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin mở miệng con,' },
          { label: 'Cộng đoàn', role: 'response', text: 'cho con cất tiếng ngợi khen Ngài.' },
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Vua sắp ngự đến là Chúa Tể,\nta hãy cùng phủ phục suy tôn.',
            isItalic: true,
            gapBefore: true,
          },
        ],
        note: 'Cộng đoàn đứng, làm dấu Thánh Giá trên môi khi xướng câu mở đầu.',
      },
      {
        id: 'ks-02',
        section: 'Thánh thi',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Bình minh đã rạng chiếu muôn nơi,' },
          { role: 'all', text: 'đêm tối tan dần trước ánh trời.' },
          { role: 'all', text: 'Lạy Đấng dựng nên muôn ánh sáng,' },
          { role: 'all', text: 'xin soi tâm trí suốt ngày nay.' },
        ],
      },
      {
        id: 'ks-03',
        section: 'Thánh thi',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Xin giữ môi miệng khỏi dối gian,' },
          { role: 'all', text: 'giữ lòng trong sạch sống bình an.' },
          { role: 'all', text: 'Tôn vinh Ba Ngôi Thiên Chúa cả,' },
          { role: 'all', text: 'ngợi khen danh Chúa đến muôn đời. A-men.' },
        ],
      },
      {
        id: 'ks-04',
        section: 'Ca Vịnh Tv 62 (63) - Tâm hồn khao khát Chúa',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Lạy Thiên Chúa, Ngài là Chúa con thờ, ngay từ rạng đông con tìm kiếm Chúa.',
            isItalic: true,
          },
        ],
      },
      {
        id: 'ks-05',
        section: 'Ca Vịnh Tv 62 (63) - Tâm hồn khao khát Chúa',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Lạy Thiên Chúa, Ngài là Chúa con thờ,' },
          { role: 'all', text: 'ngay từ rạng đông con tìm kiếm Chúa.' },
          { role: 'all', text: 'Linh hồn con đã khát khao Ngài,' },
          { role: 'all', text: 'tấm thân này mòn mỏi đợi trông,' },
          { role: 'all', text: 'như mảnh đất hoang khô cằn, không giọt nước.' },
        ],
      },
      {
        id: 'ks-06',
        section: 'Ca Vịnh Tv 62 (63) - Tâm hồn khao khát Chúa',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Bởi ân tình Ngài quý hơn mạng sống,' },
          { role: 'all', text: 'môi miệng con xin ca ngợi Ngài.' },
          { role: 'all', text: 'Suốt cả đời con, nguyện dâng lời chúc tụng,' },
          { role: 'all', text: 'và giơ tay cầu khẩn danh Ngài.' },
        ],
      },
      {
        id: 'ks-07',
        section: 'Ca Vịnh Tv 148 - Ca ngợi Chúa trên trời dưới đất',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Hãy ca ngợi Chúa tự chốn trời cao!',
            isItalic: true,
          },
        ],
      },
      {
        id: 'ks-08',
        section: 'Ca Vịnh Tv 148 - Ca ngợi Chúa trên trời dưới đất',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Hãy ca ngợi Chúa đi, muôn thiên thần của Chúa,' },
          { role: 'all', text: 'hãy ca ngợi Người, toàn thể chư binh!' },
          { role: 'all', text: 'Mặt trời với mặt trăng, hãy ca ngợi Chúa đi,' },
          { role: 'all', text: 'muôn tinh tú rạng ngời, hãy ca ngợi Người!' },
        ],
      },
      {
        id: 'ks-09',
        section: 'Lời Chúa (Is 11, 1-3a)',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Từ gốc tổ Gie-sê, sẽ đâm ra một nhánh nhỏ, từ cội rễ ấy, sẽ mọc lên một mầm non. Trên người này, Thần Trí Chúa sẽ ngự lại: Thần Trí khôn ngoan và minh mẫn, Thần Trí mưu lược và hùng dũng, Thần Trí hiểu biết và tôn sùng. Thần Trí sẽ làm cho Người đầy lòng kính sợ Chúa.',
          },
        ],
      },
      {
        id: 'ks-10',
        section: 'Xướng đáp',
        layout: 'tabular',
        lines: [
          { label: 'XĐ', role: 'xd', text: 'Giê-ru-sa-lem hỡi,' },
          { label: '*', role: 'star', text: 'Chúa sẽ chiếu toả ánh sáng trên ngươi.' },
          { label: 'X', role: 'x', text: 'Và trên ngươi vinh quang Chúa xuất hiện.' },
        ],
      },
      {
        id: 'ks-11',
        section: 'Thánh ca Tin Mừng · Benedictus',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Chúa đã đến viếng thăm và cứu chuộc dân Người.',
            isItalic: true,
          },
        ],
        note: 'Cộng đoàn đứng và làm dấu Thánh Giá khi bắt đầu Thánh ca Tin Mừng.',
      },
      {
        id: 'ks-12',
        section: 'Thánh ca Tin Mừng · Benedictus',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Chúc tụng Đức Chúa là Thiên Chúa Ít-ra-en,' },
          { role: 'all', text: 'đã viếng thăm cứu chuộc dân Người.' },
          { role: 'all', text: 'Từ dòng dõi trung thần Đa-vít,' },
          { role: 'all', text: 'Người đã cho xuất hiện Vị Cứu Tinh quyền thế giúp ta.' },
        ],
      },
      {
        id: 'ks-13',
        section: 'Thánh ca Tin Mừng · Benedictus',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Thiên Chúa ta đầy lòng trắc ẩn,' },
          { role: 'all', text: 'cho Vầng Đông tự chốn cao vời viếng thăm ta,' },
          { role: 'all', text: 'soi sáng những ai ngồi nơi tối tăm và trong bóng tử thần,' },
          { role: 'all', text: 'dẫn ta bước vào đường nẻo bình an.' },
        ],
      },
      {
        id: 'ks-14',
        section: 'Lời cầu',
        layout: 'intercession',
        lines: [
          {
            role: 'all',
            text: 'Đấng cứu chuộc chúng ta là Đức Ki-tô sẽ ngự đến đầy oai phong rực rỡ. Ta hãy tha thiết nguyện xin rằng :',
          },
          {
            role: 'response',
            text: 'Lạy Chúa Giê-su, xin ngự đến.',
            isItalic: true,
            gapBefore: true,
          },
        ],
      },
      {
        id: 'ks-15',
        section: 'Lời cầu',
        layout: 'intercession',
        lines: [
          {
            role: 'all',
            text: 'Lạy Chúa Ki-tô, trong ngày Chúa giáng lâm vinh hiển, xin nhìn đến phận hèn chúng con, mà làm cho chúng con đáng hưởng hồng ân Chúa ban tặng.',
          },
          {
            role: 'response',
            text: 'Lạy Chúa Giê-su, xin ngự đến.',
            isItalic: true,
            gapBefore: true,
          },
        ],
      },
      {
        id: 'ks-16',
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lạy Thiên Chúa toàn năng, ước chi vầng hồng chiếu toả vinh quang Chúa, là Thánh Tử Giê-su Ki-tô, rực sáng trong tâm hồn chúng con, để khi Người xuất hiện và đánh tan mọi bóng tối mịt mù, thiên hạ sẽ thấy rõ: chúng con là con cái ánh sáng. Chúng con cầu xin nhờ Đức Ki-tô, Chúa chúng con. A-men.',
          },
        ],
      },
    ],
  },

  'kinh-trua': {
    id: 'kinh-trua',
    name: 'Kinh Trưa',
    latinName: 'Hora Media',
    timeHint: '11:30 – 14:00',
    feastTitle: 'Các Giờ Kinh Phụng Vụ · Kinh Trưa',
    season: 'thuong-nien',
    sourceLabel: 'Bản dịch Nhóm Phiên Dịch CGKPV',
    slides: [
      {
        id: 'ktr-01',
        section: 'Giáo đầu',
        layout: 'tabular',
        lines: [
          { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin tới giúp con.' },
          { label: 'Cộng đoàn', role: 'response', text: 'Muôn lạy Chúa, xin mau phù trợ.' },
        ],
      },
      {
        id: 'ktr-02',
        section: 'Thánh thi',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Lạy Chúa đầy quyền năng chân lý,' },
          { role: 'all', text: 'Ngài điều hòa nhịp bước thời gian.' },
          { role: 'all', text: 'Sớm mai rực rỡ huy hoàng,' },
          { role: 'all', text: 'giữa trưa tỏa nắng nồng nàn khắp nơi.' },
        ],
      },
      {
        id: 'ktr-03',
        section: 'Ca Vịnh Tv 118 (119) - Yêu mến Lời Chúa',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Lời Chúa là ngọn đèn soi cho con bước, là ánh sáng chỉ đường con đi.',
            isItalic: true,
          },
        ],
      },
      {
        id: 'ktr-04',
        section: 'Ca Vịnh Tv 118 (119) - Yêu mến Lời Chúa',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Lạy Chúa, lời Ngài tồn tại đến muôn đời,' },
          { role: 'all', text: 'vững bền như trời xanh vĩnh cửu.' },
          { role: 'all', text: 'Lòng thành tín Ngài truyền từ đời nọ tới đời kia,' },
          { role: 'all', text: 'Ngài đặt nền trái đất, trái đất liền vững bền.' },
        ],
      },
      {
        id: 'ktr-05',
        section: 'Lời Chúa (Gl 6, 2)',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Anh em hãy mang gánh nặng cho nhau, như vậy là anh em chu toàn luật Đức Ki-tô.',
          },
        ],
      },
      {
        id: 'ktr-06',
        section: 'Xướng đáp',
        layout: 'tabular',
        lines: [
          { label: 'XĐ', role: 'xd', text: 'Tôi chúc tụng Chúa trong mọi lúc,' },
          { label: '*', role: 'star', text: 'miệng tôi hằng vang tiếng ngợi khen Người.' },
          { label: 'X', role: 'x', text: 'Hồn tôi hãnh diện vì Chúa.' },
        ],
      },
      {
        id: 'ktr-07',
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lạy Chúa, giữa lúc công việc bộn bề trong ngày, xin cho chúng con biết kết hợp mọi lao nhọc với hy tế của Đức Ki-tô, để mưu ích cho phần rỗi muôn người. Chúng con cầu xin nhờ Đức Ki-tô, Chúa chúng con. A-men.',
          },
        ],
      },
    ],
  },

  'kinh-chieu': {
    id: 'kinh-chieu',
    name: 'Kinh Chiều',
    latinName: 'Vesperae',
    timeHint: '17:00 – 19:30',
    feastTitle: 'Các Giờ Kinh Phụng Vụ · Kinh Chiều',
    season: 'thuong-nien',
    sourceLabel: 'Bản dịch Nhóm Phiên Dịch CGKPV',
    slides: [
      {
        id: 'kc-01',
        section: 'Giáo đầu',
        layout: 'tabular',
        lines: [
          { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin tới giúp con.' },
          { label: 'Cộng đoàn', role: 'response', text: 'Muôn lạy Chúa, xin mau phù trợ.' },
        ],
      },
      {
        id: 'kc-02',
        section: 'Thánh thi',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Ngày tàn bóng xế khuất non xa,' },
          { role: 'all', text: 'lạy Đấng Tạo Thành sáng chói lòa.' },
          { role: 'all', text: 'Dẫu ánh dương trần nay lặn xuống,' },
          { role: 'all', text: 'tình thương của Chúa chẳng phai nhòa.' },
        ],
      },
      {
        id: 'kc-03',
        section: 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Tôi sẽ nâng chén mừng ơn cứu độ, và kêu cầu thánh danh Đức Chúa.',
            isItalic: true,
          },
        ],
      },
      {
        id: 'kc-04',
        section: 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Biết lấy chi đền đáp Chúa bây giờ' },
          { role: 'all', text: 'vì mọi ơn lành Người đã ban cho?' },
          { role: 'all', text: 'Tôi xin nâng chén mừng ơn cứu độ' },
          { role: 'all', text: 'và kêu cầu thánh danh Đức Chúa.' },
        ],
      },
      {
        id: 'kc-05',
        section: 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Lời khấn nguyện với Đức Chúa, tôi xin giữ trọn,' },
          { role: 'all', text: 'trước mặt toàn thể dân Người.' },
          { role: 'all', text: 'Tôi sẽ dâng lễ tế tạ ơn,' },
          { role: 'all', text: 'và kêu cầu thánh danh Đức Chúa.' },
        ],
      },
      {
        id: 'kc-06',
        section: 'Lời Chúa (1 Pr 1, 18-21)',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Anh em biết rằng không phải nhờ những của chóng hư nát như vàng hay bạc mà anh em đã được cứu chuộc, nhưng nhờ bửu huyết của Đức Ki-tô. Nhờ Người, anh em tin vào Thiên Chúa, Đấng đã làm cho Người trỗi dậy từ cõi chết và ban cho Người vinh quang.',
          },
        ],
      },
      {
        id: 'kc-07',
        section: 'Xướng đáp',
        layout: 'tabular',
        lines: [
          { label: 'XĐ', role: 'xd', text: 'Lạy Chúa,' },
          { label: '*', role: 'star', text: 'xin tỏ cho chúng con thấy tình thương của Chúa.' },
          { label: 'X', role: 'x', text: 'Xin ban ơn cứu độ cho chúng con.' },
        ],
      },
      {
        id: 'kc-08',
        section: 'Thánh ca Tin Mừng · Magnificat',
        layout: 'tabular',
        lines: [
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Linh hồn tôi ngợi khen Đức Chúa, thần trí tôi hớn hở vui mừng vì Thiên Chúa Đấng cứu độ tôi.',
            isItalic: true,
          },
        ],
        note: 'Cộng đoàn đứng và làm dấu Thánh Giá khi bắt đầu Thánh ca Magnificat.',
      },
      {
        id: 'kc-09',
        section: 'Thánh ca Tin Mừng · Magnificat',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Linh hồn tôi ngợi khen Đức Chúa,' },
          { role: 'all', text: 'thần trí tôi hớn hở vui mừng' },
          { role: 'all', text: 'vì Thiên Chúa, Đấng cứu độ tôi.' },
          { role: 'all', text: 'Phận nữ tỳ hèn mọn, Người đoái thương nhìn tới;' },
        ],
      },
      {
        id: 'kc-10',
        section: 'Thánh ca Tin Mừng · Magnificat',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'từ nay, hết mọi đời sẽ khen tôi diễm phúc.' },
          { role: 'all', text: 'Đấng Toàn Năng đã làm cho tôi biết bao điều cao cả,' },
          { role: 'all', text: 'danh Người thật chí thánh chí tôn!' },
        ],
      },
      {
        id: 'kc-11',
        section: 'Lời cầu',
        layout: 'intercession',
        lines: [
          {
            role: 'all',
            text: 'Lạy Chúa, cảm tạ Ngài đã gìn giữ chúng con suốt ngày hôm nay. Ta hãy tha thiết kêu xin rằng :',
          },
          {
            role: 'response',
            text: 'Lạy Chúa, xin nghe lời chúng con cầu khẩn.',
            isItalic: true,
            gapBefore: true,
          },
        ],
      },
      {
        id: 'kc-12',
        section: 'Lời cầu',
        layout: 'intercession',
        lines: [
          {
            role: 'all',
            text: 'Xin cho mọi tín hữu đã qua đời được hưởng ánh sáng tôn nhan Chúa muôn đời.',
          },
          {
            role: 'response',
            text: 'Lạy Chúa, xin nghe lời chúng con cầu khẩn.',
            isItalic: true,
            gapBefore: true,
          },
        ],
      },
      {
        id: 'kc-13',
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lạy Chúa, khi ngày đã xế chiều, chúng con dâng lên Chúa lời cảm tạ và phó thác đêm nay trong bàn tay yêu thương của Ngài. Chúng con cầu xin nhờ Đức Ki-tô, Chúa chúng con. A-men.',
          },
        ],
      },
    ],
  },

  'kinh-toi': {
    id: 'kinh-toi',
    name: 'Kinh Tối',
    latinName: 'Completorium',
    timeHint: '20:30 – 22:30',
    feastTitle: 'Các Giờ Kinh Phụng Vụ · Kinh Tối',
    season: 'thuong-nien',
    sourceLabel: 'Bản dịch Nhóm Phiên Dịch CGKPV',
    slides: [
      {
        id: 'kt-01',
        section: 'Giáo đầu',
        layout: 'tabular',
        lines: [
          { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin tới giúp con.' },
          { label: 'Cộng đoàn', role: 'response', text: 'Muôn lạy Chúa, xin mau phù trợ.' },
        ],
      },
      {
        id: 'kt-02',
        section: 'Thánh thi',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Trước khi ánh sáng nhạt nhòa,' },
          { role: 'all', text: 'lạy Đấng Tạo Hóa, thiết tha kêu cầu.' },
          { role: 'all', text: 'Nguyện thương che chở đêm thâu,' },
          { role: 'all', text: 'giữ gìn con cái ngủ sâu an bình.' },
        ],
      },
      {
        id: 'kt-03',
        section: 'Ca Vịnh Tv 4 - Bình an khi ngả lưng',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Vừa nằm xuống là con liền an giấc,' },
          { role: 'all', text: 'vì chỉ có Ngài, lạy Chúa,' },
          { role: 'all', text: 'cho con được sống yên hàn.' },
        ],
      },
      {
        id: 'kt-04',
        section: 'Xướng đáp',
        layout: 'tabular',
        lines: [
          { label: 'XĐ', role: 'xd', text: 'Lạy Chúa,' },
          { label: '*', role: 'star', text: 'con xin phó thác hồn con trong tay Ngài.' },
          { label: 'X', role: 'x', text: 'Chúa đã cứu chuộc con, lạy Thiên Chúa chân thành.' },
        ],
      },
      {
        id: 'kt-05',
        section: 'Thánh ca Tin Mừng · Nunc Dimittis',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Muôn lạy Chúa, giờ đây theo lời Ngài đã hứa,' },
          { role: 'all', text: 'xin để tôi tớ này được an bình ra đi.' },
          { role: 'all', text: 'Vì chính mắt con được thấy ơn cứu độ' },
          { role: 'all', text: 'Chúa đã dành sẵn cho muôn dân.' },
        ],
      },
      {
        id: 'kt-06',
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lạy Chúa, xin viếng thăm nhà này và xua đuổi mọi mưu chước kẻ thù. Xin cho các thiên thần Chúa đến gìn giữ chúng con trong bình an. Nhờ Đức Ki-tô, Chúa chúng con. A-men.',
          },
        ],
      },
    ],
  },

  'kinh-sach': {
    id: 'kinh-sach',
    name: 'Kinh Sách',
    latinName: 'Officium Lectionis',
    timeHint: 'Bất cứ giờ nào trong ngày',
    feastTitle: 'Các Giờ Kinh Phụng Vụ · Kinh Sách',
    season: 'thuong-nien',
    sourceLabel: 'Bản dịch Nhóm Phiên Dịch CGKPV',
    slides: [
      {
        id: 'ksach-01',
        section: 'Giáo đầu',
        layout: 'tabular',
        lines: [
          { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin mở miệng con,' },
          { label: 'Cộng đoàn', role: 'response', text: 'cho con cất tiếng ngợi khen Ngài.' },
          {
            label: 'ĐC',
            role: 'antiphon',
            text: 'Hãy đến ta cùng reo hò mừng Chúa,\ntung hô Người là Núi Đá cứu độ ta.',
            isItalic: true,
            gapBefore: true,
          },
        ],
      },
      {
        id: 'ksach-02',
        section: 'Ca Vịnh Tv 94 (95) - Lời mời gọi tôn thờ Thiên Chúa',
        layout: 'standard',
        lines: [
          { role: 'all', text: 'Hãy đến ta cùng reo hò mừng Chúa,' },
          { role: 'all', text: 'tung hô Người là Núi Đá cứu độ ta.' },
          { role: 'all', text: 'Vào trước thánh nhan dâng lời cảm tạ,' },
          { role: 'all', text: 'cùng hòa vang theo điệu nhạc cung đàn.' },
        ],
      },
      {
        id: 'ksach-03',
        section: 'Lời Chúa (Dt 4, 12)',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lời Chúa sống động, hữu hiệu và sắc bén hơn cả gươm hai lưỡi, xuyên thấu nơi phân cách tâm với linh, cốt với tủy, và phán đoán những tư tưởng cùng ý định trong lòng.',
          },
        ],
      },
      {
        id: 'ksach-04',
        section: 'Xướng đáp',
        layout: 'tabular',
        lines: [
          { label: 'XĐ', role: 'xd', text: 'Lời Chúa là ngọn đèn soi cho con bước,' },
          { label: '*', role: 'star', text: 'là ánh sáng chỉ đường con đi.' },
          { label: 'X', role: 'x', text: 'Lạy Chúa, Lời Ngài là tinh thần và là sự sống.' },
        ],
      },
      {
        id: 'ksach-05',
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [
          {
            role: 'all',
            text: 'Lạy Thiên Chúa là Đấng khôn ngoan vô cùng, xin mở trí cho chúng con hiểu thấu Lời Chúa và đem ra thực hành trong đời sống hằng ngày. Chúng con cầu xin nhờ Đức Ki-tô, Chúa chúng con. A-men.',
          },
        ],
      },
    ],
  },
};

export const HOUR_ORDER: HourId[] = [
  'kinh-sang',
  'kinh-trua',
  'kinh-chieu',
  'kinh-toi',
  'kinh-sach',
];
