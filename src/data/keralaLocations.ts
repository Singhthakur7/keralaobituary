import { DistrictId } from '../types/portal';

export interface DistrictLocationData {
  id: DistrictId;
  en: string;
  ml: string;
  hi: string;
  isPilot?: boolean;
  taluks: {
    name: string;
    localBodies: string[];
    institutions: string[];
  }[];
}

export const KERALA_DISTRICTS: DistrictLocationData[] = [
  {
    id: 'thiruvananthapuram',
    en: 'Thiruvananthapuram',
    ml: 'തിരുവനന്തപുരം',
    hi: 'तिरुवनंतपुरम',
    taluks: [
      {
        name: 'Thiruvananthapuram',
        localBodies: ['Kowdiar Corporation Ward', 'Pattom Ward', 'Vazhuthacaud Ward', 'Kazhakootam'],
        institutions: ['Sree Padmanabhaswamy Temple', 'St. Joseph Metropolitan Cathedral, Palayam', 'Palayam Juma Masjid Mahallu', 'Santhikavadam Civic Crematorium'],
      },
      {
        name: 'Neyyattinkara',
        localBodies: ['Neyyattinkara Municipality', 'Balaramapuram', 'Kovalam'],
        institutions: ['Neyyattinkara Sree Krishna Swamy Temple', 'Immaculate Conception Cathedral, Neyyattinkara'],
      },
      {
        name: 'Chirayinkeezhu',
        localBodies: ['Attingal Municipality', 'Chirayinkeezhu Panchayat'],
        institutions: ['Sarkara Devi Temple', 'Attingal Juma Masjid Mahallu'],
      },
    ],
  },
  {
    id: 'kollam',
    en: 'Kollam',
    ml: 'കൊല്ലം',
    hi: 'कोल्लम',
    taluks: [
      {
        name: 'Kollam',
        localBodies: ['Kollam Corporation', 'Tangasseri', 'Mayyanad'],
        institutions: ['Infant Jesus Cathedral, Tangasseri', 'Asramam Sree Krishna Swamy Temple', 'Jonakappuram Valiya Palli Mahallu'],
      },
      {
        name: 'Kottarakkara',
        localBodies: ['Kottarakkara Municipality', 'Ezhukone', 'Vettikkavala'],
        institutions: ['Kottarakkara Maha Ganapathy Temple', 'Mar Thoma Church, Kottarakkara'],
      },
    ],
  },
  {
    id: 'pathanamthitta',
    en: 'Pathanamthitta',
    ml: 'പത്തനംതിട്ട',
    hi: 'पत्तनमतिट्टा',
    taluks: [
      {
        name: 'Thiruvalla',
        localBodies: ['Thiruvalla Municipality', 'Kaviyoor', 'Kuttoor', 'Niranam'],
        institutions: ['St. Mary’s Orthodox Valiyapally, Niranam', 'Sree Vallabha Temple, Thiruvalla', 'St. John’s Cathedral, Thiruvalla'],
      },
      {
        name: 'Kozhencherry',
        localBodies: ['Pathanamthitta Municipality', 'Kozhencherry Panchayat', 'Maramon'],
        institutions: ['St. Thomas Mar Thoma Church, Kozhencherry', 'Aranmula Parthasarathy Temple'],
      },
    ],
  },
  {
    id: 'alappuzha',
    en: 'Alappuzha',
    ml: 'ആലപ്പുഴ',
    hi: 'अलप्पुझा',
    taluks: [
      {
        name: 'Ambalappuzha',
        localBodies: ['Alappuzha Municipality', 'Ambalappuzha North', 'Punnapra'],
        institutions: ['Ambalappuzha Sree Krishna Swamy Temple', 'Mount Carmel Cathedral, Alappuzha', 'Pazhavangadi Juma Masjid Mahallu'],
      },
      {
        name: 'Kuttanad',
        localBodies: ['Edathua', 'Champakulam', 'Pulincunnoo'],
        institutions: ['St. George Forane Church, Edathua', 'St. Mary’s Basilica, Champakulam'],
      },
      {
        name: 'Chengannur',
        localBodies: ['Chengannur Municipality', 'Pandanad', 'Mannar'],
        institutions: ['Chengannur Mahadeva Temple', 'Old Syrian Church, Chengannur'],
      },
    ],
  },
  {
    id: 'kottayam',
    en: 'Kottayam',
    ml: 'കോട്ടയം',
    hi: 'कोट्टयम',
    isPilot: true,
    taluks: [
      {
        name: 'Kottayam',
        localBodies: [
          'Kottayam Municipality',
          'Kumarakom Grama Panchayat',
          'Ettumanoor Municipality',
          'Puthuppally Grama Panchayat',
          'Athirampuzha Grama Panchayat',
          'Manarcadu Grama Panchayat',
        ],
        institutions: [
          "St. Mary's Jacobite Syrian Church, Kumarakom",
          'Thirunakkara Mahadeva Temple',
          'Ettumanoor Mahadeva Temple',
          'St. Mary’s Orthodox Syrian Valiyapally, Kottayam',
          'St. Mary’s Forane Church, Athirampuzha',
          'Thazhathangady Juma Masjid Mahallu',
        ],
      },
      {
        name: 'Changanassery',
        localBodies: [
          'Changanassery Municipality',
          'Vazhappally Grama Panchayat',
          'Karukachal Grama Panchayat',
          'Kurichy Grama Panchayat',
          'Nedumkunnam Grama Panchayat',
        ],
        institutions: [
          'Vazhappally Maha Siva Temple',
          'St. Mary’s Metropolitan Cathedral, Changanassery',
          'Puthoorpally Juma Masjid Mahallu',
          'Kavilkavu Bhagavathy Temple',
        ],
      },
      {
        name: 'Kanjirappally',
        localBodies: [
          'Erattupetta Municipality',
          'Kanjirappally Grama Panchayat',
          'Ponkunnam (Chirakkadavu)',
          'Mundakayam Grama Panchayat',
          'Erumely Grama Panchayat',
        ],
        institutions: [
          'Erattupetta Central Juma Masjid Mahallu',
          'St. Dominic’s Cathedral, Kanjirappally',
          'Chirakkadavu Sree Mahadeva Temple',
          'Erumely Vavar Masjid Mahallu',
        ],
      },
      {
        name: 'Meenachil',
        localBodies: [
          'Pala Municipality',
          'Bharananganam Grama Panchayat',
          'Ramapuram Grama Panchayat',
          'Kidangoor Grama Panchayat',
          'Uzhavoor Grama Panchayat',
        ],
        institutions: [
          'St. Thomas Cathedral Parish, Pala',
          'St. Mary’s Forane Church, Bharananganam',
          'Lalam Mahadeva Temple, Pala',
          'Kidangoor Subramanya Swamy Temple',
        ],
      },
      {
        name: 'Vaikom',
        localBodies: [
          'Vaikom Municipality',
          'Kaduthuruthy Grama Panchayat',
          'Thalayolaparambu (Vadayar)',
          'Vechoor Grama Panchayat',
          'T.V. Puram Grama Panchayat',
        ],
        institutions: [
          'Vaikom Mahadeva Temple',
          'St. Mary’s Forane Church (Valiyapally), Kaduthuruthy',
          'Vaikom Town Juma Masjid Mahallu',
          'St. Joseph’s Church, Vaikom',
        ],
      },
    ],
  },
  {
    id: 'idukki',
    en: 'Idukki',
    ml: 'ഇടുക്കി',
    hi: 'इडुक्की',
    taluks: [
      {
        name: 'Thodupuzha',
        localBodies: ['Thodupuzha Municipality', 'Muttom', 'Karimannoor'],
        institutions: ['Thodupuzha Sree Krishna Swamy Temple', 'St. Sebastian’s Church, Thodupuzha', 'Thodupuzha Town Juma Masjid Mahallu'],
      },
      {
        name: 'Devikulam',
        localBodies: ['Munnar Grama Panchayat', 'Adimali'],
        institutions: ['Mount Carmel Church, Munnar', 'Subramanya Swamy Temple, Munnar'],
      },
    ],
  },
  {
    id: 'ernakulam',
    en: 'Ernakulam',
    ml: 'എറണാകുളം',
    hi: 'एर्णाकुलम',
    taluks: [
      {
        name: 'Kanayannur',
        localBodies: ['Kochi Corporation', 'Thrikkakara Municipality', 'Thripunithura Municipality', 'Edappally'],
        institutions: ['St. George Forane Church, Edappally', 'Ernakulam Shiva Temple', 'Sree Poornathrayeesa Temple', 'Ernakulam Central Juma Masjid Mahallu'],
      },
      {
        name: 'Aluva',
        localBodies: ['Aluva Municipality', 'Angamaly Municipality', 'Kalady'],
        institutions: ['Aluva Mahadeva Temple', 'St. George Basilica, Angamaly', 'Aluva Town Juma Masjid Mahallu'],
      },
      {
        name: 'Muvattupuzha',
        localBodies: ['Muvattupuzha Municipality', 'Piravom Municipality', 'Koothattukulam'],
        institutions: ['Holy Magi Forane Church, Muvattupuzha', 'Piravom Valiyapally'],
      },
    ],
  },
  {
    id: 'thrissur',
    en: 'Thrissur',
    ml: 'തൃശ്ശൂർ',
    hi: 'त्रिशूर',
    taluks: [
      {
        name: 'Thrissur',
        localBodies: ['Thrissur Corporation', 'Ollur', 'Ayyanthole'],
        institutions: ['Vadakkunnathan Temple', 'Our Lady of Dolours Basilica, Thrissur', 'Thrissur Central Juma Masjid Mahallu'],
      },
      {
        name: 'Chavakkad',
        localBodies: ['Guruvayur Municipality', 'Chavakkad Municipality'],
        institutions: ['Guruvayur Sree Krishna Temple', 'Palayur St. Thomas Church'],
      },
    ],
  },
  {
    id: 'palakkad',
    en: 'Palakkad',
    ml: 'പാലക്കാട്',
    hi: 'पलक्कड़',
    taluks: [
      {
        name: 'Palakkad',
        localBodies: ['Palakkad Municipality', 'Kalpathy', 'Malampuzha'],
        institutions: ['Kalpathy Viswanathaswamy Temple', 'St. Raphael’s Cathedral, Palakkad', 'Pudupally Theruvu Juma Masjid Mahallu'],
      },
      {
        name: 'Ottapalam',
        localBodies: ['Ottapalam Municipality', 'Shornur Municipality'],
        institutions: ['Chinakkathoor Bhagavathy Temple', 'Ottapalam Juma Masjid Mahallu'],
      },
    ],
  },
  {
    id: 'malappuram',
    en: 'Malappuram',
    ml: 'മലപ്പുറം',
    hi: 'मलप्पुरम',
    taluks: [
      {
        name: 'Ernad',
        localBodies: ['Malappuram Municipality', 'Manjeri Municipality', 'Areekode'],
        institutions: ['Malappuram Central Juma Masjid Mahallu', 'Thirumandhamkunnu Bhagavathy Temple'],
      },
      {
        name: 'Tirur',
        localBodies: ['Tirur Municipality', 'Tanur Municipality', 'Ponnani Municipality'],
        institutions: ['Ponnani Valiya Juma Masjid Mahallu', 'Thrikkandiyoor Shiva Temple'],
      },
    ],
  },
  {
    id: 'kozhikode',
    en: 'Kozhikode',
    ml: 'കോഴിക്കോട്',
    hi: 'कोझिकोड',
    taluks: [
      {
        name: 'Kozhikode',
        localBodies: ['Kozhikode Corporation', 'Beypore', 'Feroke Municipality', 'Elathur'],
        institutions: ['Mishkal Palli Mahallu', 'Tali Mahadeva Temple', 'Mother of God Cathedral, Kozhikode'],
      },
      {
        name: 'Vatakara',
        localBodies: ['Vatakara Municipality', 'Payyoli Municipality'],
        institutions: ['Lokanarkavu Temple', 'Vatakara Town Juma Masjid Mahallu'],
      },
    ],
  },
  {
    id: 'wayanad',
    en: 'Wayanad',
    ml: 'വയനാട്',
    hi: 'वायनाड',
    taluks: [
      {
        name: 'Vythiri',
        localBodies: ['Kalpetta Municipality', 'Meppadi', 'Vythiri'],
        institutions: ['Kalpetta Juma Masjid Mahallu', 'St. Joseph’s Church, Kalpetta', 'Ananthanatha Swami Temple'],
      },
      {
        name: 'Sulthan Bathery',
        localBodies: ['Sulthan Bathery Municipality', 'Pulpally'],
        institutions: ['Maha Ganapathy Temple, Sulthan Bathery', 'St. Mary’s Orthodox Cathedral, Sulthan Bathery'],
      },
    ],
  },
  {
    id: 'kannur',
    en: 'Kannur',
    ml: 'കണ്ണൂർ',
    hi: 'कन्नूर',
    taluks: [
      {
        name: 'Kannur',
        localBodies: ['Kannur Corporation', 'Valapattanam', 'Azhikode'],
        institutions: ['Rajarajeshwara Temple, Taliparamba', 'Holy Trinity Cathedral, Kannur', 'City Juma Masjid Mahallu, Kannur'],
      },
      {
        name: 'Thalassery',
        localBodies: ['Thalassery Municipality', 'Dharmadam', 'Panoor'],
        institutions: ['Thiruvangad Sree Ramaswami Temple', 'Odathil Palli Mahallu, Thalassery'],
      },
    ],
  },
  {
    id: 'kasaragod',
    en: 'Kasaragod',
    ml: 'കാസർഗോഡ്',
    hi: 'कासरगोड',
    taluks: [
      {
        name: 'Kasaragod',
        localBodies: ['Kasaragod Municipality', 'Thalangara', 'Madhur'],
        institutions: ['Malik Dinar Juma Masjid Mahallu', 'Madhur Sree Madanantheshwara Temple'],
      },
      {
        name: 'Hosdurg',
        localBodies: ['Kanhangad Municipality', 'Nileshwaram Municipality'],
        institutions: ['Anandashram Civic Memorial', 'Kanhangad Town Juma Masjid Mahallu'],
      },
    ],
  },
];

export function getDistrictName(id: DistrictId, lang: 'en' | 'ml' | 'hi'): string {
  const found = KERALA_DISTRICTS.find((d) => d.id === id);
  if (!found) return id;
  return found[lang];
}
