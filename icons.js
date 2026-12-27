/* =====================================================
   Nối Thú Vui Vẻ - 16 Cute Vector Animal Icons (ES5)
   Pure inline SVG strings — crisp on Retina & iOS 9,
   zero external images, zero emoji compatibility issues.
   ===================================================== */

(function (global) {
  'use strict';

  var ANIMALS = [
    {
      id: 'cat',
      name: 'Mèo Cam',
      bg: '#FFF0D6',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="14,26 12,10 27,20" fill="#FF9E44" stroke="#3B2B20" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<polygon points="50,26 52,10 37,20" fill="#FF9E44" stroke="#3B2B20" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<polygon points="17,24 16,15 24,21" fill="#FFA4BC"/>' +
        '<polygon points="47,24 48,15 40,21" fill="#FFA4BC"/>' +
        '<ellipse cx="32" cy="36" rx="22" ry="19" fill="#FFB86B" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<path d="M32 18v7M26 19l1.5 6M38 19l-1.5 6" stroke="#C96A1E" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="24" cy="34" r="3.5" fill="#3B2B20"/><circle cx="40" cy="34" r="3.5" fill="#3B2B20"/>' +
        '<circle cx="22.8" cy="32.8" r="1.2" fill="#FFF"/><circle cx="38.8" cy="32.8" r="1.2" fill="#FFF"/>' +
        '<polygon points="29,39 35,39 32,43" fill="#FF6B8A"/>' +
        '<path d="M27 45q2.5 3 5 0q2.5 3 5 0" fill="none" stroke="#3B2B20" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M10 37h9M10 42h9M54 37h-9M54 42h-9" stroke="#3B2B20" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'dog',
      name: 'Cún Nâu',
      bg: '#F7E7CE',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="14" cy="35" rx="7" ry="14" transform="rotate(16 14 35)" fill="#9E6234" stroke="#3B2B20" stroke-width="2.6"/>' +
        '<ellipse cx="50" cy="35" rx="7" ry="14" transform="rotate(-16 50 35)" fill="#9E6234" stroke="#3B2B20" stroke-width="2.6"/>' +
        '<ellipse cx="32" cy="34" rx="20" ry="20" fill="#C98A55" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<ellipse cx="32" cy="42" rx="13" ry="10" fill="#FFE8CE"/>' +
        '<circle cx="24" cy="30" r="3.6" fill="#3B2B20"/><circle cx="40" cy="30" r="3.6" fill="#3B2B20"/>' +
        '<circle cx="22.8" cy="28.8" r="1.2" fill="#FFF"/><circle cx="38.8" cy="28.8" r="1.2" fill="#FFF"/>' +
        '<ellipse cx="32" cy="38" rx="4.5" ry="3.2" fill="#3B2B20"/>' +
        '<path d="M29 44q3 4.5 6 0" fill="#FF6B8A" stroke="#3B2B20" stroke-width="2"/>' +
        '</svg>'
    },
    {
      id: 'rabbit',
      name: 'Thỏ Hồng',
      bg: '#FFE8F0',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="22" cy="18" rx="6.5" ry="14" transform="rotate(-10 22 18)" fill="#FFF" stroke="#3B2B20" stroke-width="2.6"/>' +
        '<ellipse cx="42" cy="18" rx="6.5" ry="14" transform="rotate(10 42 18)" fill="#FFF" stroke="#3B2B20" stroke-width="2.6"/>' +
        '<ellipse cx="22" cy="19" rx="3.2" ry="9" transform="rotate(-10 22 19)" fill="#FF9EB8"/>' +
        '<ellipse cx="42" cy="19" rx="3.2" ry="9" transform="rotate(10 42 19)" fill="#FF9EB8"/>' +
        '<ellipse cx="32" cy="40" rx="20" ry="17" fill="#FFF" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<circle cx="24" cy="38" r="3.3" fill="#3B2B20"/><circle cx="40" cy="38" r="3.3" fill="#3B2B20"/>' +
        '<ellipse cx="19" cy="43" rx="4" ry="2.4" fill="#FFA4BC"/><ellipse cx="45" cy="43" rx="4" ry="2.4" fill="#FFA4BC"/>' +
        '<ellipse cx="32" cy="42" rx="3.4" ry="2.3" fill="#FF6B9A"/>' +
        '<path d="M27 47q2.5 2.5 5 0q2.5 2.5 5 0" fill="none" stroke="#3B2B20" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'frog',
      name: 'Ếch Xanh',
      bg: '#E3F8DC',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="21" r="9.5" fill="#5CC95F" stroke="#2D4226" stroke-width="2.6"/>' +
        '<circle cx="44" cy="21" r="9.5" fill="#5CC95F" stroke="#2D4226" stroke-width="2.6"/>' +
        '<ellipse cx="32" cy="38" rx="23" ry="17" fill="#6FD66C" stroke="#2D4226" stroke-width="2.8"/>' +
        '<circle cx="20" cy="20" r="5" fill="#FFF"/><circle cx="44" cy="20" r="5" fill="#FFF"/>' +
        '<circle cx="20" cy="20" r="2.7" fill="#222"/><circle cx="44" cy="20" r="2.7" fill="#222"/>' +
        '<ellipse cx="17" cy="40" rx="4.2" ry="2.5" fill="#FF9EB5"/><ellipse cx="47" cy="40" rx="4.2" ry="2.5" fill="#FF9EB5"/>' +
        '<path d="M22 41q10 9 20 0" fill="none" stroke="#2D4226" stroke-width="2.6" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'duck',
      name: 'Vịt Vàng',
      bg: '#FFF8CC',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M29 14q-2-7 5-6q-1 3 3 6" fill="#FFE047" stroke="#3B2B20" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="32" cy="34" r="21" fill="#FFE047" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<circle cx="23" cy="29" r="3.6" fill="#3B2B20"/><circle cx="41" cy="29" r="3.6" fill="#3B2B20"/>' +
        '<circle cx="21.8" cy="27.8" r="1.2" fill="#FFF"/><circle cx="39.8" cy="27.8" r="1.2" fill="#FFF"/>' +
        '<ellipse cx="17" cy="35" rx="4" ry="2.4" fill="#FF9EB5"/><ellipse cx="47" cy="35" rx="4" ry="2.4" fill="#FF9EB5"/>' +
        '<ellipse cx="32" cy="39" rx="9" ry="5.5" fill="#FF8C32" stroke="#3B2B20" stroke-width="2.4"/>' +
        '<path d="M25 39q7 2.8 14 0" fill="none" stroke="#3B2B20" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'panda',
      name: 'Gấu Trúc',
      bg: '#EAF0F6',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="15" cy="18" r="8.5" fill="#2F3338" stroke="#1E2023" stroke-width="2"/>' +
        '<circle cx="49" cy="18" r="8.5" fill="#2F3338" stroke="#1E2023" stroke-width="2"/>' +
        '<ellipse cx="32" cy="36" rx="22" ry="19" fill="#FFFFFF" stroke="#2F3338" stroke-width="2.8"/>' +
        '<ellipse cx="22" cy="34" rx="7" ry="6" transform="rotate(-18 22 34)" fill="#2F3338"/>' +
        '<ellipse cx="42" cy="34" rx="7" ry="6" transform="rotate(18 42 34)" fill="#2F3338"/>' +
        '<circle cx="23" cy="33" r="2.6" fill="#FFF"/><circle cx="41" cy="33" r="2.6" fill="#FFF"/>' +
        '<circle cx="23.5" cy="33" r="1.2" fill="#111"/><circle cx="40.5" cy="33" r="1.2" fill="#111"/>' +
        '<ellipse cx="32" cy="41" rx="4" ry="2.8" fill="#2F3338"/>' +
        '<path d="M28 46q4 3 8 0" fill="none" stroke="#2F3338" stroke-width="2.2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'pig',
      name: 'Heo Hồng',
      bg: '#FFE0EB',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="12,26 10,12 26,18" fill="#FF92B8" stroke="#3B2B20" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="52,26 54,12 38,18" fill="#FF92B8" stroke="#3B2B20" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="32" cy="36" rx="22" ry="19" fill="#FFB2CC" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<circle cx="22" cy="30" r="3.4" fill="#3B2B20"/><circle cx="42" cy="30" r="3.4" fill="#3B2B20"/>' +
        '<ellipse cx="32" cy="40" rx="10" ry="7.2" fill="#FF7EA9" stroke="#3B2B20" stroke-width="2.4"/>' +
        '<ellipse cx="28.5" cy="40" rx="1.8" ry="2.8" fill="#3B2B20"/><ellipse cx="35.5" cy="40" rx="1.8" ry="2.8" fill="#3B2B20"/>' +
        '</svg>'
    },
    {
      id: 'fox',
      name: 'Cáo Đỏ',
      bg: '#FFE8DB',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="12,29 10,10 29,21" fill="#E85A34" stroke="#3B2B20" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<polygon points="52,29 54,10 35,21" fill="#E85A34" stroke="#3B2B20" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<polygon points="15,25 14,15 24,22" fill="#FFF2E6"/>' +
        '<polygon points="49,25 50,15 40,22" fill="#FFF2E6"/>' +
        '<path d="M10 36Q10 18 32 18Q54 18 54 36Q46 53 32 54Q18 53 10 36Z" fill="#EE6A3E" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<path d="M11 36Q22 36 32 45Q42 36 53 36Q46 53 32 54Q18 53 11 36Z" fill="#FFF5EA"/>' +
        '<circle cx="22" cy="33" r="3.4" fill="#3B2B20"/><circle cx="42" cy="33" r="3.4" fill="#3B2B20"/>' +
        '<ellipse cx="32" cy="46" rx="4.2" ry="3.2" fill="#3B2B20"/>' +
        '</svg>'
    },
    {
      id: 'fish',
      name: 'Cá Xanh',
      bg: '#DDF3FF',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="44,32 58,20 58,44" fill="#38BDF8" stroke="#1E3A5F" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M22 20q8-9 17-2" fill="#38BDF8" stroke="#1E3A5F" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="29" cy="33" rx="20" ry="15" fill="#5CCBFF" stroke="#1E3A5F" stroke-width="2.8"/>' +
        '<path d="M31 20q5 13 0 26" fill="none" stroke="#1E3A5F" stroke-width="2.2"/>' +
        '<circle cx="20" cy="30" r="4.8" fill="#FFF" stroke="#1E3A5F" stroke-width="2"/>' +
        '<circle cx="19" cy="30" r="2.4" fill="#1E3A5F"/>' +
        '<path d="M12 37q4 3 8 1" fill="none" stroke="#1E3A5F" stroke-width="2.2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'owl',
      name: 'Cú Tím',
      bg: '#EEE5FF',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="15,24 14,10 26,18" fill="#7E57C2" stroke="#2D1E42" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="49,24 50,10 38,18" fill="#7E57C2" stroke="#2D1E42" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="32" cy="35" rx="21" ry="21" fill="#8B63CE" stroke="#2D1E42" stroke-width="2.8"/>' +
        '<ellipse cx="32" cy="46" rx="14" ry="9" fill="#E3D4FF"/>' +
        '<circle cx="23" cy="30" r="8.5" fill="#FFF" stroke="#2D1E42" stroke-width="2.3"/>' +
        '<circle cx="41" cy="30" r="8.5" fill="#FFF" stroke="#2D1E42" stroke-width="2.3"/>' +
        '<circle cx="24" cy="30" r="4" fill="#2D1E42"/><circle cx="40" cy="30" r="4" fill="#2D1E42"/>' +
        '<circle cx="22.8" cy="28.5" r="1.4" fill="#FFF"/><circle cx="38.8" cy="28.5" r="1.4" fill="#FFF"/>' +
        '<polygon points="28,37 36,37 32,44" fill="#FFB300" stroke="#2D1E42" stroke-width="2" stroke-linejoin="round"/>' +
        '</svg>'
    },
    {
      id: 'bee',
      name: 'Ong Mật',
      bg: '#FFF6D1',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="22" cy="19" rx="11" ry="7" transform="rotate(-24 22 19)" fill="#DDF4FF" stroke="#3B2B20" stroke-width="2.4"/>' +
        '<ellipse cx="42" cy="19" rx="11" ry="7" transform="rotate(24 42 19)" fill="#DDF4FF" stroke="#3B2B20" stroke-width="2.4"/>' +
        '<ellipse cx="32" cy="37" rx="22" ry="17" fill="#FFD93B" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<path d="M24 21v32M34 20v34M44 23v28" stroke="#3B2B20" stroke-width="5.2" stroke-linecap="butt"/>' +
        '<circle cx="17" cy="34" r="3" fill="#3B2B20"/>' +
        '<circle cx="15.8" cy="32.8" r="1.1" fill="#FFF"/>' +
        '<path d="M12 41q4 2.8 7 0" fill="none" stroke="#3B2B20" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'penguin',
      name: 'Chim Cánh Cụt',
      bg: '#E1EEF8',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="32" cy="34" rx="20" ry="22" fill="#2F3B4C" stroke="#1E2530" stroke-width="2.8"/>' +
        '<ellipse cx="32" cy="40" rx="14" ry="15" fill="#FFF"/>' +
        '<circle cx="24" cy="28" r="5" fill="#FFF"/><circle cx="40" cy="28" r="5" fill="#FFF"/>' +
        '<circle cx="24" cy="28" r="2.7" fill="#1E2530"/><circle cx="40" cy="28" r="2.7" fill="#1E2530"/>' +
        '<polygon points="27,34 37,34 32,41" fill="#FF9800" stroke="#1E2530" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="22" cy="54" rx="6.5" ry="3.5" fill="#FF9800" stroke="#1E2530" stroke-width="2"/>' +
        '<ellipse cx="42" cy="54" rx="6.5" ry="3.5" fill="#FF9800" stroke="#1E2530" stroke-width="2"/>' +
        '</svg>'
    },
    {
      id: 'bear',
      name: 'Gấu Nâu',
      bg: '#F2E2D4',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="15" cy="18" r="8" fill="#8C5A34" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<circle cx="49" cy="18" r="8" fill="#8C5A34" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<circle cx="15" cy="18" r="4" fill="#D4A373"/><circle cx="49" cy="18" r="4" fill="#D4A373"/>' +
        '<ellipse cx="32" cy="36" rx="22" ry="19" fill="#A66E43" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<ellipse cx="32" cy="42" rx="11" ry="8.5" fill="#F2D4B6"/>' +
        '<circle cx="23" cy="31" r="3.4" fill="#3B2B20"/><circle cx="41" cy="31" r="3.4" fill="#3B2B20"/>' +
        '<ellipse cx="32" cy="39" rx="4" ry="2.8" fill="#3B2B20"/>' +
        '<path d="M27 44q2.5 2.8 5 0q2.5 2.8 5 0" fill="none" stroke="#3B2B20" stroke-width="2.1" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'butterfly',
      name: 'Bướm Hồng',
      bg: '#FFE8F8',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="19" cy="24" rx="13" ry="11" transform="rotate(-22 19 24)" fill="#FF73B9" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<ellipse cx="45" cy="24" rx="13" ry="11" transform="rotate(22 45 24)" fill="#FF73B9" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<ellipse cx="21" cy="41" rx="10" ry="8.5" fill="#B388FF" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<ellipse cx="43" cy="41" rx="10" ry="8.5" fill="#B388FF" stroke="#3B2B20" stroke-width="2.5"/>' +
        '<circle cx="18" cy="23" r="4" fill="#FFE066"/><circle cx="46" cy="23" r="4" fill="#FFE066"/>' +
        '<rect x="28" y="18" width="8" height="30" rx="4" fill="#3B2B20"/>' +
        '<path d="M29 18q-4-8-8-8M35 18q4-8 8-8" fill="none" stroke="#3B2B20" stroke-width="2.2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'chick',
      name: 'Gà Con',
      bg: '#E8FAEC',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M25 14q7-8 14 0" fill="#F04E45" stroke="#3B2B20" stroke-width="2.4"/>' +
        '<circle cx="32" cy="35" r="20" fill="#FFF3B0" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<circle cx="24" cy="31" r="3.4" fill="#3B2B20"/><circle cx="40" cy="31" r="3.4" fill="#3B2B20"/>' +
        '<polygon points="28,37 36,37 32,43" fill="#FF8C32" stroke="#3B2B20" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="18" cy="38" rx="4" ry="2.4" fill="#FF9EB5"/><ellipse cx="46" cy="38" rx="4" ry="2.4" fill="#FF9EB5"/>' +
        '<path d="M12 42q8 11 20 11q12 0 20-11" fill="#FFFFFF" stroke="#3B2B20" stroke-width="2.4"/>' +
        '</svg>'
    },
    {
      id: 'octopus',
      name: 'Bạch Tuộc',
      bg: '#FFE9E6',
      svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M14 42q-4 11 2 12q5 0 6-9M24 44q0 12 4 12q4 0 4-10M34 44q0 12 4 12q4 0 4-10M44 42q2 12 7 12q4 0 1-11" fill="none" stroke="#F26B5E" stroke-width="6.5" stroke-linecap="round"/>' +
        '<circle cx="32" cy="29" r="19" fill="#FF7E6B" stroke="#3B2B20" stroke-width="2.8"/>' +
        '<circle cx="24" cy="29" r="4.2" fill="#3B2B20"/><circle cx="40" cy="29" r="4.2" fill="#3B2B20"/>' +
        '<circle cx="22.8" cy="27.5" r="1.4" fill="#FFF"/><circle cx="38.8" cy="27.5" r="1.4" fill="#FFF"/>' +
        '<path d="M27 36q5 4 10 0" fill="none" stroke="#3B2B20" stroke-width="2.4" stroke-linecap="round"/>' +
        '</svg>'
    }
  ];

  global.ONET_ANIMALS = ANIMALS;
}(window));
