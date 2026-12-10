import { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  FileText,
  HelpCircle,
  Layers,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { RichMath } from '../components/MathTex';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SECTIONS, TOPICS } from '../data/topics';
import {
  checkGeneratedAnswer,
  DIFFICULTY_META,
  generateProblem,
} from '../utils/problemGenerator';
import { awardXp, updateIndependentWork, useProgress } from '../utils/progressStore';
import { safeGetJson, safeSetJson } from '../utils/safeStorage';

const WORK_STORAGE_KEY = 'chiziqli-algebra-mustaqil-ish-v1';
const CUSTOM_TASKS_KEY = 'chiziqli-algebra-mustaqil-custom-v1';
const TOTAL_SECTIONS = 17;
const MAX_TOTAL_SCORE = 10;
const POINTS_PER_SECTION = MAX_TOTAL_SCORE / TOTAL_SECTIONS; // 0.5882352941176471

const CURATED_TASKS = [
  {
    topicId: 1,
    title: 'Matritsalar ustida amallar va transponirlash',
    deadline: '1-hafta',
    xp: 30,
    statement:
      'Berilgan $A = \\begin{pmatrix} 2 & -1 \\\\ 3 & 4 \\end{pmatrix}$ va $B = \\begin{pmatrix} 1 & 5 \\\\ -2 & 0 \\end{pmatrix}$ matritsalar uchun $C = 2A - B^T$ matritsani toping va uning izini ($\\text{tr}(C) = c_{11} + c_{22}$) hisoblang.',
    hint: 'Avval $B^T$ transponirlangan matritsani tuzing (satrlarni ustunlarga almashtiring), keyin $2A$ dan ayiring va asosiy diagonal elementlarini qo‘shing.',
    expectedAnswers: ['10'],
    numericValue: 10,
    answerPrompt: 'tr(C) qiymatini kiriting (masalan: 10)',
  },
  {
    topicId: 2,
    title: '3-tartibli determinant va Laplas yoyilmasi',
    deadline: '2-hafta',
    xp: 30,
    statement:
      '$\\Delta = \\begin{vmatrix} 2 & 0 & -1 \\\\ 3 & 4 & 2 \\\\ -1 & 1 & 3 \\end{vmatrix}$ determinantni birinchi satr bo‘yicha Laplas yoyilmasi orqali hisoblang.',
    hint: '1-satrda $a_{12}=0$ bo‘lgani uchun faqat $a_{11}A_{11} + a_{13}A_{13}$ yig‘indisini hisoblash kifoya.',
    expectedAnswers: ['13'],
    numericValue: 13,
    answerPrompt: 'Determinant qiymatini kiriting',
  },
  {
    topicId: 3,
    title: 'Teskari matritsa va matritsa rangi',
    deadline: '3-hafta',
    xp: 30,
    statement:
      '$A = \\begin{pmatrix} 3 & 2 \\\\ 4 & 3 \\end{pmatrix}$ matritsaning teskarisi $A^{-1}$ ni toping, $A \\cdot A^{-1} = E$ shartini tekshiring hamda $A^{-1}$ ning $(1,2)$-elementini aniqlang.',
    hint: '$\\det(A) = 3\\cdot 3 - 2\\cdot 4 = 1$. Ikkinchi tartibli matritsa uchun $A^{-1} = \\frac{1}{\\det(A)}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.',
    expectedAnswers: ['-2'],
    numericValue: -2,
    answerPrompt: 'A⁻¹ ning (1,2)-elementini kiriting',
  },
  {
    topicId: 4,
    title: 'Chiziqli tenglamalar sistemasini Kramer va Gauss usulida yechish',
    deadline: '4-hafta',
    xp: 30,
    statement:
      'Quyidagi sistemani Kramer formulasi bilan yeching: $\\begin{cases} 2x + y = 7 \\\\ x - 3y = -7 \\end{cases}$. Topilgan yechimdan $x + y$ qiymatini hisoblang.',
    hint: '$\\Delta = \\begin{vmatrix} 2 & 1 \\\\ 1 & -3 \\end{vmatrix} = -7$, $\\Delta_x = \\begin{vmatrix} 7 & 1 \\\\ -7 & -3 \\end{vmatrix} = -14$, so‘ngra $y$ ni toping.',
    expectedAnswers: ['5'],
    numericValue: 5,
    answerPrompt: 'x + y qiymatini kiriting',
  },
  {
    topicId: 5,
    title: 'Bir jinsli sistema va fundamental yechimlar sistemasi',
    deadline: '5-hafta',
    xp: 30,
    statement:
      '$\\begin{pmatrix} 1 & 2 & -1 & 3 \\\\ 2 & 4 & -2 & 6 \\end{pmatrix} x = 0$ bir jinsli ChATS uchun koeffitsiyentlar matritsasining rangi $r = 1$ ekanligini ko‘rsating va fundamental yechimlar sistemasidagi vektorlar soni $k = n - r$ ni toping.',
    hint: 'Noma’lumlar soni $n = 4$. Ikkinchi satr birinchi satrga proporsional ($R_2 = 2R_1$). Demak $k = n - r$.',
    expectedAnswers: ['3'],
    numericValue: 3,
    answerPrompt: 'Fundamental yechimlar soni k ni kiriting',
  },
  {
    topicId: 6,
    title: 'Vektorlar va ularning skalyar, vektor ko‘paytmalari',
    deadline: '6-hafta',
    xp: 30,
    statement:
      'Berilgan $\\vec{a} = (2, -1, 2)$ va $\\vec{b} = (1, 4, -3)$ vektorlar uchun skalyar ko‘paytma $\\vec{a} \\cdot \\vec{b}$ ni hisoblang hamda vektorlarning ortogonalligini tekshiring.',
    hint: '$\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y + a_z b_z$. Agar yig‘indi $0$ chiqmasa, vektorlar perpendikulyar emas.',
    expectedAnswers: ['-8'],
    numericValue: -8,
    answerPrompt: 'Skalyar ko‘paytma qiymatini kiriting',
  },
  {
    topicId: 7,
    title: 'Yevklid fazosida norma va burchak',
    deadline: '7-hafta',
    xp: 30,
    statement:
      '$\\mathbb{R}^4$ Yevklid fazosida $\\vec{u} = (1, 2, -2, 4)$ vektorning uzunligi (normasi) $\\|\\vec{u}\\|$ ni hisoblang.',
    hint: '$\\|\\vec{u}\\| = \\sqrt{u_1^2 + u_2^2 + u_3^2 + u_4^2} = \\sqrt{1 + 4 + 4 + 16}$.',
    expectedAnswers: ['5'],
    numericValue: 5,
    answerPrompt: '||u|| normasini kiriting',
  },
  {
    topicId: 8,
    title: 'Chiziqli operatorning xos qiymatlari',
    deadline: '8-hafta',
    xp: 30,
    statement:
      '$A = \\begin{pmatrix} 5 & 2 \\\\ 0 & 3 \\end{pmatrix}$ matritsaning xarakteristik tenglamasi $\\det(A - \\lambda E) = 0$ ni tuzing va xos qiymatlar yig‘indisi $\\lambda_1 + \\lambda_2$ ni toping.',
    hint: 'Yuqori uchburchakli matritsaning xos qiymatlari uning diagonal elementlariga teng, shuningdek $\\lambda_1 + \\lambda_2 = \\text{tr}(A)$.',
    expectedAnswers: ['8'],
    numericValue: 8,
    answerPrompt: 'λ₁ + λ₂ yig‘indisini kiriting',
  },
  {
    topicId: 9,
    title: 'Differensial tenglama tartibi va Koshi masalasi',
    deadline: '9-hafta',
    xp: 30,
    statement:
      '$y\' = 2x + 3$ tenglamaning $y(0) = 4$ boshlang‘ich shartini qanoatlantiruvchi xususiy yechimini toping va $y(2)$ qiymatini hisoblang.',
    hint: 'Integrallang: $y(x) = x^2 + 3x + C$. Boshlang‘ich shartdan $C = 4$ kelib chiqadi.',
    expectedAnswers: ['14'],
    numericValue: 14,
    answerPrompt: 'y(2) qiymatini kiriting',
  },
  {
    topicId: 10,
    title: 'O‘zgaruvchilari ajraladigan differensial tenglama',
    deadline: '10-hafta',
    xp: 30,
    statement:
      '$\\frac{dy}{dx} = \\frac{y}{x}$ ($x > 0$) tenglamani o‘zgaruvchilarni ajratib yeching. $y(1) = 3$ bo‘lganda $y(4)$ nimaga teng?',
    hint: '$\\frac{dy}{y} = \\frac{dx}{x} \\Rightarrow \\ln|y| = \\ln|x| + \\ln C \\Rightarrow y = Cx$. Shartdan $C = 3$.',
    expectedAnswers: ['12'],
    numericValue: 12,
    answerPrompt: 'y(4) qiymatini kiriting',
  },
  {
    topicId: 11,
    title: 'Birinchi tartibli chiziqli DT (Bernulli / Variatsiya usuli)',
    deadline: '11-hafta',
    xp: 30,
    statement:
      '$y\' + 2y = 6$ chiziqli tenglamaning umumiy yechimini toping. $y(x) = C e^{-2x} + k$ ko‘rinishidagi statsionar had $k$ ning qiymatini aniqlang.',
    hint: 'Xususiy o‘zgarmas yechimni $y = k$ deb olib qo‘ying: $0 + 2k = 6$.',
    expectedAnswers: ['3'],
    numericValue: 3,
    answerPrompt: 'k qiymatini kiriting',
  },
  {
    topicId: 12,
    title: 'Ikkinchi tartibli o‘zgarmas koeffitsiyentli DT',
    deadline: '12-hafta',
    xp: 30,
    statement:
      '$y\'\' - 5y\' + 6y = 0$ tenglamaning xarakteristik tenglamasi $\\lambda^2 - 5\\lambda + 6 = 0$ ning ildizlari ko‘paytmasi $\\lambda_1 \\cdot \\lambda_2$ ni toping va umumiy yechimni yozing.',
    hint: 'Viyet teoremasiga ko‘ra $\\lambda_1 \\cdot \\lambda_2 = 6$ (ildizlar $\\lambda_1 = 2, \\lambda_2 = 3$). Umumiy yechim: $y = C_1 e^{2x} + C_2 e^{3x}$.',
    expectedAnswers: ['6'],
    numericValue: 6,
    answerPrompt: 'λ₁ · λ₂ qiymatini kiriting',
  },
  {
    topicId: 13,
    title: 'To‘la differensialli tenglama sharti',
    deadline: '13-hafta',
    xp: 30,
    statement:
      '$(2xy + 3)dx + (x^2 - 4y)dy = 0$ tenglama to‘la differensialli tenglama ekanini $\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$ orqali tekshiring va bu umumiy xususiy hosila qiymatini ($x=2$ nuqtada) toping.',
    hint: '$P = 2xy + 3 \\Rightarrow \\frac{\\partial P}{\\partial y} = 2x$. $Q = x^2 - 4y \\Rightarrow \\frac{\\partial Q}{\\partial x} = 2x$. $x=2$ da qiymatni hisoblang.',
    expectedAnswers: ['4'],
    numericValue: 4,
    answerPrompt: 'x = 2 dagi hosila qiymatini kiriting',
  },
  {
    topicId: 14,
    title: 'Hosilaga nisbatan yechilmagan tenglamalar (Klero tenglamasi)',
    deadline: '14-hafta',
    xp: 30,
    statement:
      '$y = x y\' + (y\')^2$ Klero tenglamasining umumiy yechimlar oilasi $y = Cx + C^2$ da $C = 2$ bo‘lgan to‘g‘ri chiziqning $x = 3$ nuqtadagi qiymatini toping.',
    hint: '$y = Cx + C^2$ formulaga $C = 2$ va $x = 3$ ni qo‘ying.',
    expectedAnswers: ['10'],
    numericValue: 10,
    answerPrompt: 'y(3) qiymatini kiriting',
  },
  {
    topicId: 15,
    title: 'Oddiy differensial tenglamalar sistemasi barqarorligi',
    deadline: '15-hafta',
    xp: 30,
    statement:
      '$\\begin{cases} \\dot{x} = -x \\\\ \\dot{y} = -4y \\end{cases}$ sistemaning koeffitsiyentlar matritsasi $A = \\begin{pmatrix} -1 & 0 \\\\ 0 & -4 \\end{pmatrix}$ uchun $\\det(A)$ ni toping va muvozanat nuqtasi turini aniqlang (barqaror tugun).',
    hint: '$\\lambda_1 = -1 < 0, \\lambda_2 = -4 < 0$ bo‘lgani uchun $(0,0)$ nuqta barqaror tugun hisoblanadi. $\\det(A) = (-1)(-4)$.',
    expectedAnswers: ['4'],
    numericValue: 4,
    answerPrompt: 'det(A) qiymatini kiriting',
  },
  {
    topicId: 16,
    title: 'Fazoda tekislik va nuqtadan tekislikkacha masofa',
    deadline: '16-hafta',
    xp: 30,
    statement:
      '$M_0(1, 2, 2)$ nuqtadan $2x - y + 2z - 1 = 0$ tekislikkacha bo‘lgan $d$ masofani formula yordamida hisoblang.',
    hint: '$d = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}} = \\frac{|2(1) - 1(2) + 2(2) - 1|}{\\sqrt{4 + 1 + 4}}$.',
    expectedAnswers: ['1'],
    numericValue: 1,
    answerPrompt: 'd masofani kiriting',
  },
  {
    topicId: 17,
    title: 'Kvadratik shaklni kanonik ko‘rinishga keltirish',
    deadline: '17-hafta',
    xp: 30,
    statement:
      '$Q(x_1, x_2) = 2x_1^2 + 6x_1x_2 + 2x_2^2$ kvadratik shaklning simmetrik matritsasi $A = \\begin{pmatrix} 2 & 3 \\\\ 3 & 2 \\end{pmatrix}$ ning determinantini hisoblab, Silvestr mezoni bo‘yicha shaklning ishora aniqligini tekshiring.',
    hint: '$\\Delta_1 = 2 > 0$, $\\Delta_2 = \\det(A) = 2\\cdot 2 - 3\\cdot 3 = -5 < 0$. Demak shakl ishorasi o‘zgaruvchan.',
    expectedAnswers: ['-5'],
    numericValue: -5,
    answerPrompt: 'det(A) qiymatini kiriting',
  },
];

const LABELS = {
  uz: {
    badge: "MUSTAQIL TA'LIM • 17 TA BO'LIM (10 BALLIK TIZIM)",
    title: 'Mustaqil ish bo‘limi',
    subtitle:
      "17 ta bo‘limdan iborat mustaqil ish topshiriqlari. 1 ta bo‘lim tasdiqlansa 0.5882352941176471 bal, barcha 17 ta bo‘lim tasdiqlansa 10 bal beriladi.",
    variantLabel: 'Talaba varianti:',
    difficultyLabel: 'Yangi variant darajasi:',
    completed: 'Tekshirilgan bo‘lim',
    progressPct: 'O‘zlashtirish',
    earnedScore: 'Mustaqil ish bali',
    sectionWord: 'bo‘lim',
    allModulesBtn: 'Barcha 17 bo‘lim',
    prevSection: 'Oldingi bo‘lim',
    nextSection: 'Keyingi bo‘lim',
    printBtn: 'Hisobotni chop etish / PDF',
    allSections: 'Barcha bo‘limlar',
    allStatuses: 'Barchasi',
    doneOnly: 'Tekshirilganlar',
    todoOnly: 'Tekshirilmaganlar',
    searchPlaceholder: "Mavzu, formula yoki topshiriq bo'yicha qidirish...",
    curatedTab: 'Asosiy topshiriq',
    generatedTab: 'Yangi variant (Generator)',
    newVariantBtn: 'Boshqa variant yaratish',
    showHint: 'Usuliy ko‘rsatmani ko‘rish',
    hideHint: 'Ko‘rsatmani yashirish',
    checkBtn: 'Tekshirish',
    correctMsg: 'To‘g‘ri javob! Mustaqil ish natijasi tasdiqlandi.',
    wrongMsg: 'Javob mos kelmadi. Ko‘rsatmani ko‘rib qayta hisoblang.',
    notesLabel: 'Yozma yechim / Qoralama (Markdown + LaTeX qo‘llab-quvvatlanadi):',
    notesPlaceholder:
      'Masalani yechish qadamlarini yozing... Masalan: $\\det(A) = 3\\cdot 3 - 2\\cdot 4 = 1$',
    previewOn: 'Jonli KaTeX ko‘rinish',
    previewOff: 'Muharrirga qaytish',
    markVerified: 'Tekshirildi',
    verifiedUndo: 'Tekshirilgan (Bekor qilish)',
    verifiedBadge: 'Tekshirilgan',
    studentSelectLabel: 'Tekshirilayotgan talaba:',
    localProfileLabel: 'Joriy mahalliy profil',
    askAi: 'AI Ustozdan yordam',
    teacherPanelTitle: "O'qituvchi paneli: Yangi mustaqil ish qo'shish",
    teacherAddBtn: 'Topshiriqni qo‘shish',
    taskTitlePh: 'Topshiriq sarlavhasi',
    taskDeadlinePh: 'Muddat (masalan: 5-hafta)',
    taskStatementPh: 'Masala matni ($...$ va $$...$$ LaTeX formulalar bilan)',
    taskHintPh: 'Talabalar uchun qisqa usuliy ko‘rsatma (ixtiyoriy)',
    taskAnswerPh: 'Tekshirish uchun aniq javob (ixtiyoriy, masalan: 12)',
    emptyList: 'Tanlangan filtrlar bo‘yicha mustaqil ish topshirig‘i topilmadi.',
  },
  ru: {
    badge: 'САМОСТОЯТЕЛЬНАЯ РАБОТА • 17 РАЗДЕЛОВ (10 БАЛЛОВ)',
    title: 'Раздел самостоятельной работы',
    subtitle:
      '17 разделов самостоятельной работы. За 1 проверенный раздел начисляется 0.5882352941176471 балла, за все 17 разделов — 10 баллов.',
    variantLabel: 'Вариант студента:',
    difficultyLabel: 'Уровень генератора:',
    completed: 'Проверено разделов',
    progressPct: 'Прогресс',
    earnedScore: 'Балл (из 10)',
    sectionWord: 'раздел',
    allModulesBtn: 'Все 17 разделов',
    prevSection: 'Предыдущий раздел',
    nextSection: 'Следующий раздел',
    printBtn: 'Печать / PDF отчёт',
    allSections: 'Все разделы',
    allStatuses: 'Все',
    doneOnly: 'Проверенные',
    todoOnly: 'Непроверенные',
    searchPlaceholder: 'Поиск по теме, формуле или условию...',
    curatedTab: 'Основное задание',
    generatedTab: 'Новый вариант (Генератор)',
    newVariantBtn: 'Сгенерировать новый вариант',
    showHint: 'Показать методическую подсказку',
    hideHint: 'Скрыть подсказку',
    checkBtn: 'Проверить',
    correctMsg: 'Верный ответ! Решение подтверждено.',
    wrongMsg: 'Ответ не совпал. Проверьте вычисления и подсказку.',
    notesLabel: 'Письменное решение / Черновик (поддержка Markdown + LaTeX):',
    notesPlaceholder:
      'Запишите шаги решения... Например: $\\det(A) = 3\\cdot 3 - 2\\cdot 4 = 1$',
    previewOn: 'Предпросмотр KaTeX',
    previewOff: 'Вернуться в редактор',
    markVerified: 'Проверено',
    verifiedUndo: 'Проверено (Снять)',
    verifiedBadge: 'Проверено',
    studentSelectLabel: 'Проверяемый студент:',
    localProfileLabel: 'Текущий локальный профиль',
    askAi: 'Спросить AI Учителя',
    teacherPanelTitle: 'Панель преподавателя: Добавить задание',
    teacherAddBtn: 'Добавить задание',
    taskTitlePh: 'Название задания',
    taskDeadlinePh: 'Срок (например: 5-неделя)',
    taskStatementPh: 'Условие задачи (с формулами $...$ и $$...$$)',
    taskHintPh: 'Методическая подсказка (необязательно)',
    taskAnswerPh: 'Точный ответ для проверки (необязательно)',
    emptyList: 'По выбранным фильтрам задания не найдены.',
  },
  en: {
    badge: 'INDEPENDENT STUDY • 17 SECTIONS (10-POINT SCALE)',
    title: 'Independent Study Sections',
    subtitle:
      '17 independent study sections. Each verified section awards 0.5882352941176471 pts (10 / 17), up to 10 points total for all 17 sections.',
    variantLabel: 'Student Variant:',
    difficultyLabel: 'Variant Difficulty:',
    completed: 'Verified Sections',
    progressPct: 'Completion',
    earnedScore: 'Total Score',
    sectionWord: 'section',
    allModulesBtn: 'All 17 Sections',
    prevSection: 'Previous Section',
    nextSection: 'Next Section',
    printBtn: 'Print / Export PDF',
    allSections: 'All Modules',
    allStatuses: 'All',
    doneOnly: 'Verified',
    todoOnly: 'Unverified',
    searchPlaceholder: 'Search by topic, formula, or problem statement...',
    curatedTab: 'Core Assignment',
    generatedTab: 'Dynamic Variant',
    newVariantBtn: 'Generate New Variant',
    showHint: 'Show Method Hint',
    hideHint: 'Hide Hint',
    checkBtn: 'Check Answer',
    correctMsg: 'Correct! Assignment solution verified.',
    wrongMsg: 'Not quite right. Review the hint and recalculate.',
    notesLabel: 'Written Solution / Scratchpad (Markdown + LaTeX supported):',
    notesPlaceholder:
      'Write your step-by-step derivation... e.g. $\\det(A) = 3\\cdot 3 - 2\\cdot 4 = 1$',
    previewOn: 'Live KaTeX Preview',
    previewOff: 'Back to Editor',
    markVerified: 'Mark Verified',
    verifiedUndo: 'Verified (Undo)',
    verifiedBadge: 'Verified',
    studentSelectLabel: 'Student submission:',
    localProfileLabel: 'Current local profile',
    askAi: 'Ask AI Tutor',
    teacherPanelTitle: 'Teacher Controls: Add Custom Independent Task',
    teacherAddBtn: 'Add Assignment',
    taskTitlePh: 'Assignment title',
    taskDeadlinePh: 'Deadline (e.g. Week 5)',
    taskStatementPh: 'Problem statement with $...$ or $$...$$ LaTeX',
    taskHintPh: 'Optional method hint for students',
    taskAnswerPh: 'Optional exact answer for auto-check',
    emptyList: 'No assignments match the selected filters.',
  },
};

function loadLegacyDrafts() {
  const saved = safeGetJson(WORK_STORAGE_KEY, null);
  return {
    variant: Number(saved?.variant) || 1,
    notes: saved?.notes && typeof saved.notes === 'object' ? saved.notes : {},
    answers: saved?.answers && typeof saved.answers === 'object' ? saved.answers : {},
  };
}

export default function MustaqilIshPage({ projectorMode = false }) {
  const { lang } = useLanguage();
  const { profile, isTeacher, teacherToken } = useAuth();
  const progress = useProgress();
  const L = LABELS[lang] || LABELS.uz;

  const [customTasks, setCustomTasks] = useState(() =>
    safeGetJson(CUSTOM_TASKS_KEY, []),
  );

  // O'qituvchi Supabase talabalarini ko'rib "Tekshirildi" bosishi uchun
  const [studentsList, setStudentsList] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('local');
  const [verifyingUid, setVerifyingUid] = useState(null);
  const [teacherActionError, setTeacherActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!isTeacher || !teacherToken) {
      setStudentsList([]);
      setSelectedStudentId('local');
      return () => {
        cancelled = true;
      };
    }

    fetch('/api/teacher-auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ action: 'students', token: teacherToken }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.students)) {
          setStudentsList(data.students);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isTeacher, teacherToken]);

  // Bir martalik legacy notes/answers migratsiyasi (eski completedIds ni tekshirilgan deb olmaymiz)
  useEffect(() => {
    const storeIndep = progress.independentWork;
    const hasStoreNotes =
      storeIndep?.notes && Object.keys(storeIndep.notes).length > 0;
    const legacy = loadLegacyDrafts();
    if (
      !hasStoreNotes &&
      (Object.keys(legacy.notes).length > 0 || Object.keys(legacy.answers).length > 0)
    ) {
      updateIndependentWork({
        variant: storeIndep?.variant || legacy.variant || 1,
        notes: { ...legacy.notes, ...(storeIndep?.notes || {}) },
        answers: { ...legacy.answers, ...(storeIndep?.answers || {}) },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRemoteStudent = useMemo(() => {
    if (!isTeacher || selectedStudentId === 'local') return null;
    return studentsList.find((s) => s.id === selectedStudentId) || null;
  }, [isTeacher, selectedStudentId, studentsList]);

  const workState = useMemo(() => {
    if (selectedRemoteStudent) {
      const rem = selectedRemoteStudent.progress?.independentWork || {};
      return {
        variant: Number(rem.variant) || 1,
        verifiedIds: Array.isArray(rem.verifiedIds) ? rem.verifiedIds : [],
        xpClaimedIds: Array.isArray(rem.xpClaimedIds) ? rem.xpClaimedIds : [],
        notes: rem.notes && typeof rem.notes === 'object' ? rem.notes : {},
        answers: rem.answers && typeof rem.answers === 'object' ? rem.answers : {},
        timestamps:
          rem.timestamps && typeof rem.timestamps === 'object' ? rem.timestamps : {},
      };
    }

    const cur = progress.independentWork || {};
    return {
      variant: Number(cur.variant) || 1,
      verifiedIds: Array.isArray(cur.verifiedIds) ? cur.verifiedIds : [],
      xpClaimedIds: Array.isArray(cur.xpClaimedIds) ? cur.xpClaimedIds : [],
      notes: cur.notes && typeof cur.notes === 'object' ? cur.notes : {},
      answers: cur.answers && typeof cur.answers === 'object' ? cur.answers : {},
      timestamps:
        cur.timestamps && typeof cur.timestamps === 'object' ? cur.timestamps : {},
    };
  }, [progress.independentWork, selectedRemoteStudent]);

  const [selectedSection, setSelectedSection] = useState(1);
  const [sectionFilter, setSectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState('medium');

  const [modeById, setModeById] = useState({});
  const [generatedById, setGeneratedById] = useState({});
  const [openHints, setOpenHints] = useState({});
  const [previewNotes, setPreviewNotes] = useState({});
  const [checkFeedback, setCheckFeedback] = useState({});

  const [newTask, setNewTask] = useState({
    topicId: 1,
    title: '',
    deadline: '',
    statement: '',
    hint: '',
    expectedAnswer: '',
  });
  const [showTeacherForm, setShowTeacherForm] = useState(false);

  const persistLocalWork = (nextPatch) => {
    const merged = {
      ...workState,
      ...nextPatch,
    };
    const vCount = CURATED_TASKS.filter((t) =>
      (merged.verifiedIds || []).includes(`topic-${t.topicId}`),
    ).length;
    merged.score =
      vCount >= TOTAL_SECTIONS ? MAX_TOTAL_SCORE : (vCount * MAX_TOTAL_SCORE) / TOTAL_SECTIONS;
    updateIndependentWork(merged);
    safeSetJson(WORK_STORAGE_KEY, {
      variant: merged.variant,
      notes: merged.notes,
      answers: merged.answers,
    });
  };

  const allTasks = useMemo(() => {
    const base = CURATED_TASKS.map((t) => ({
      ...t,
      uid: `topic-${t.topicId}`,
      isCustom: false,
      topic: TOPICS.find((tp) => tp.id === t.topicId),
    }));
    const custom = (Array.isArray(customTasks) ? customTasks : []).map((t) => ({
      ...t,
      uid: t.uid || `custom-${t.id}`,
      isCustom: true,
      topic: TOPICS.find((tp) => tp.id === Number(t.topicId)) || TOPICS[0],
    }));
    return [...custom, ...base];
  }, [customTasks]);

  const isFilteringAll =
    selectedSection === 'all' ||
    sectionFilter !== 'all' ||
    statusFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTasks.filter((task) => {
      if (!isFilteringAll && Number(task.topicId) !== Number(selectedSection)) {
        return false;
      }
      if (sectionFilter !== 'all' && task.topic?.section !== sectionFilter) {
        return false;
      }
      const isVerified = workState.verifiedIds.includes(task.uid);
      if (statusFilter === 'done' && !isVerified) return false;
      if (statusFilter === 'todo' && isVerified) return false;
      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        task.statement.toLowerCase().includes(q) ||
        (task.topic?.title || '').toLowerCase().includes(q) ||
        String(task.topicId) === q
      );
    });
  }, [
    allTasks,
    isFilteringAll,
    selectedSection,
    sectionFilter,
    statusFilter,
    searchQuery,
    workState.verifiedIds,
  ]);

  const totalCount = allTasks.length;
  const completedCount = allTasks.filter((t) =>
    workState.verifiedIds.includes(t.uid),
  ).length;
  const verifiedSectionCount = CURATED_TASKS.filter((t) =>
    workState.verifiedIds.includes(`topic-${t.topicId}`),
  ).length;
  const completionPct = Math.round((verifiedSectionCount / TOTAL_SECTIONS) * 100);
  const exactScore =
    verifiedSectionCount >= TOTAL_SECTIONS
      ? MAX_TOTAL_SCORE
      : (verifiedSectionCount * MAX_TOTAL_SCORE) / TOTAL_SECTIONS;
  const compactScore =
    verifiedSectionCount === 0
      ? '0'
      : verifiedSectionCount >= TOTAL_SECTIONS
        ? '10'
        : Number(exactScore.toFixed(4));

  const studentDisplayName = selectedRemoteStudent
    ? selectedRemoteStudent.display_name ||
      selectedRemoteStudent.full_name ||
      selectedRemoteStudent.name ||
      selectedRemoteStudent.email ||
      'Talaba'
    : progress.studentName ||
      profile?.display_name ||
      profile?.full_name ||
      "Qo'qon Universiteti talabasi";

  const handleToggleVerified = async (task) => {
    if (!isTeacher) return;
    setTeacherActionError('');
    const currentlyVerified = workState.verifiedIds.includes(task.uid);
    const nextVerifiedState = !currentlyVerified;

    if (selectedRemoteStudent && teacherToken) {
      setVerifyingUid(task.uid);
      try {
        const resp = await fetch('/api/teacher-auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${teacherToken}`,
          },
          body: JSON.stringify({
            action: 'verify-independent-work',
            token: teacherToken,
            studentId: selectedRemoteStudent.id,
            taskUid: task.uid,
            verified: nextVerifiedState,
            xpReward: task.xp || 30,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.ok) {
          setTeacherActionError(data?.error || 'Tekshirishni saqlab bo‘lmadi.');
        } else {
          setStudentsList((prev) =>
            prev.map((s) =>
              s.id === selectedRemoteStudent.id
                ? {
                    ...s,
                    xp: data.xp ?? s.xp,
                    progress: {
                      ...(s.progress || {}),
                      independentWork: data.independentWork,
                    },
                  }
                : s,
            ),
          );
        }
      } catch {
        setTeacherActionError('Server bilan aloqada xatolik yuz berdi.');
      } finally {
        setVerifyingUid(null);
      }
      return;
    }

    const nextVerified = nextVerifiedState
      ? Array.from(new Set([...workState.verifiedIds, task.uid]))
      : workState.verifiedIds.filter((id) => id !== task.uid);

    let nextClaimed = workState.xpClaimedIds;
    if (nextVerifiedState && !workState.xpClaimedIds.includes(task.uid)) {
      nextClaimed = [...workState.xpClaimedIds, task.uid];
      awardXp(task.xp || 30);
    }

    const nextTimestamps = { ...workState.timestamps };
    if (nextVerifiedState) {
      nextTimestamps[task.uid] = new Date().toLocaleDateString('uz-UZ');
    }

    persistLocalWork({
      verifiedIds: nextVerified,
      xpClaimedIds: nextClaimed,
      timestamps: nextTimestamps,
    });
  };

  const handleNoteChange = (uid, value) => {
    if (selectedRemoteStudent) return;
    persistLocalWork({
      notes: { ...workState.notes, [uid]: value },
    });
  };

  const handleAnswerChange = (uid, value) => {
    if (selectedRemoteStudent) return;
    persistLocalWork({
      answers: { ...workState.answers, [uid]: value },
    });
    if (checkFeedback[uid]) {
      setCheckFeedback((prev) => ({ ...prev, [uid]: null }));
    }
  };

  const handleSwitchVariantMode = (task, nextMode) => {
    setModeById((prev) => ({ ...prev, [task.uid]: nextMode }));
    if (nextMode === 'generated' && !generatedById[task.uid]) {
      setGeneratedById((prev) => ({
        ...prev,
        [task.uid]: generateProblem(task.topicId, difficulty),
      }));
    }
  };

  const handleRegenerate = (task) => {
    setGeneratedById((prev) => ({
      ...prev,
      [task.uid]: generateProblem(task.topicId, difficulty),
    }));
    setCheckFeedback((prev) => ({ ...prev, [task.uid]: null }));
  };

  const handleCheckAnswer = (task, activeProblem) => {
    const input = workState.answers[task.uid] || '';
    const targetProblem = activeProblem || {
      expectedAnswers: task.expectedAnswers || [],
      numericValue: task.numericValue,
    };
    const res = checkGeneratedAnswer(targetProblem, input);
    setCheckFeedback((prev) => ({
      ...prev,
      [task.uid]: res.valid
        ? res.correct
          ? { ok: true, msg: L.correctMsg }
          : { ok: false, msg: L.wrongMsg }
        : { ok: false, msg: L.wrongMsg },
    }));
  };

  const handleAskAi = (task, statementText) => {
    const draft = workState.notes[task.uid]
      ? `\n\nMening hozirgi yozgan yechimim:\n${workState.notes[task.uid]}`
      : '';
    const prompt = `Mustaqil ish topshirig'i (${task.topicId}-mavzu: ${task.title}, ${workState.variant}-variant):\n${statementText}${draft}\n\nShu mustaqil ish masalasini bosqichma-bosqich tushuntirib bering.`;
    window.dispatchEvent(new CustomEvent('open-ai-ustoz', { detail: { prompt } }));
  };

  const handleAddCustomTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !newTask.statement.trim()) return;
    const item = {
      id: Date.now(),
      uid: `custom-${Date.now()}`,
      topicId: Number(newTask.topicId) || 1,
      title: newTask.title.trim(),
      deadline: newTask.deadline.trim() || 'Ixtiyoriy muddat',
      xp: 30,
      statement: newTask.statement.trim(),
      hint: newTask.hint.trim(),
      expectedAnswers: newTask.expectedAnswer.trim()
        ? [newTask.expectedAnswer.trim()]
        : [],
      numericValue: Number.isFinite(Number(newTask.expectedAnswer.trim()))
        ? Number(newTask.expectedAnswer.trim())
        : undefined,
      answerPrompt: 'Javobni kiriting',
    };
    const next = [item, ...(Array.isArray(customTasks) ? customTasks : [])];
    setCustomTasks(next);
    safeSetJson(CUSTOM_TASKS_KEY, next);
    setNewTask({
      topicId: 1,
      title: '',
      deadline: '',
      statement: '',
      hint: '',
      expectedAnswer: '',
    });
    setShowTeacherForm(false);
  };

  const handleDeleteCustomTask = (uid) => {
    const next = (Array.isArray(customTasks) ? customTasks : []).filter(
      (t) => t.uid !== uid,
    );
    setCustomTasks(next);
    safeSetJson(CUSTOM_TASKS_KEY, next);
  };

  return (
    <div className="space-y-6">
      {/* Print-only formal sheet header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
          QO&apos;QON UNIVERSITETI • Raqamli texnologiyalar va matematika kafedrasi •
          Tuzuvchi: F.Sh.Borotov, PhD
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          Chiziqli Algebra &amp; Differensial Tenglamalar — Mustaqil ish hisoboti
        </h1>
        <div className="mt-2 flex flex-wrap gap-6 text-sm text-slate-700">
          <span>
            Talaba: <strong>{studentDisplayName}</strong>
          </span>
          <span>
            Variant: <strong>{workState.variant}-variant</strong>
          </span>
          <span>
            Tasdiqlangan:{' '}
            <strong>
              {verifiedSectionCount} / {TOTAL_SECTIONS} ({completionPct}%)
            </strong>
          </span>
          <span>
            Mustaqil ish bali:{' '}
            <strong>
              {exactScore} / {MAX_TOTAL_SCORE} bal
            </strong>
          </span>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 text-white p-6 md:p-7 shadow-lg print:hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold tracking-wider">
              <ClipboardList className="w-3.5 h-3.5" />
              {L.badge}
            </div>
            <h2
              className={`font-extrabold tracking-tight ${
                projectorMode ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'
              }`}
            >
              {L.title}
            </h2>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              {L.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-slate-300">{L.completed}</div>
              <div className="text-2xl font-extrabold text-emerald-300 mt-0.5">
                {verifiedSectionCount}/{TOTAL_SECTIONS}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-slate-300">{L.progressPct}</div>
              <div className="text-2xl font-extrabold text-cyan-300 mt-0.5">
                {completionPct}%
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-slate-300">{L.earnedScore}</div>
              <div className="text-2xl font-extrabold text-amber-300 mt-0.5">
                {compactScore} / 10
              </div>
              {verifiedSectionCount > 0 && verifiedSectionCount < TOTAL_SECTIONS && (
                <div className="text-[10px] font-mono text-amber-200/90 mt-0.5">
                  {exactScore} bal
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar & controls */}
        <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs md:text-sm text-slate-200">
              <span>{L.variantLabel}</span>
              <select
                value={workState.variant}
                disabled={Boolean(selectedRemoteStudent)}
                onChange={(e) =>
                  persistLocalWork({ variant: Number(e.target.value) })
                }
                className="rounded-lg bg-slate-900/90 border border-white/25 px-3 py-1.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-60"
              >
                {Array.from({ length: 10 }, (_, idx) => idx + 1).map((v) => (
                  <option key={v} value={v}>
                    {v}-variant
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs md:text-sm text-slate-200">
              <span>{L.difficultyLabel}</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="rounded-lg bg-slate-900/90 border border-white/25 px-3 py-1.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {Object.values(DIFFICULTY_META).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isTeacher && (
              <button
                type="button"
                onClick={() => setShowTeacherForm((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {L.teacherAddBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-semibold text-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {L.printBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Teacher Student Selector (Supabase students + local) */}
      {isTeacher && studentsList.length > 0 && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs md:text-sm font-bold text-indigo-950 dark:text-indigo-200">
              {L.studentSelectLabel}
            </span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value="local">{L.localProfileLabel}</option>
              {studentsList.map((st) => {
                const sName =
                  st.display_name || st.full_name || st.name || st.email || 'Talaba';
                const verifiedCnt = Array.isArray(
                  st.progress?.independentWork?.verifiedIds,
                )
                  ? st.progress.independentWork.verifiedIds.length
                  : 0;
                return (
                  <option key={st.id} value={st.id}>
                    {sName} ({verifiedCnt}/{totalCount})
                  </option>
                );
              })}
            </select>
          </div>
          {teacherActionError && (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {teacherActionError}
            </span>
          )}
        </div>
      )}

      {/* Teacher Custom Task Form */}
      {isTeacher && showTeacherForm && (
        <form
          onSubmit={handleAddCustomTask}
          className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-5 space-y-4 print:hidden"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              {L.teacherPanelTitle}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={newTask.topicId}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, topicId: Number(e.target.value) }))
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.id}-mavzu: {tp.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder={L.taskTitlePh}
              value={newTask.title}
              onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder={L.taskDeadlinePh}
              value={newTask.deadline}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, deadline: e.target.value }))
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder={L.taskStatementPh}
            value={newTask.statement}
            onChange={(e) =>
              setNewTask((p) => ({ ...p, statement: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder={L.taskHintPh}
              value={newTask.hint}
              onChange={(e) => setNewTask((p) => ({ ...p, hint: e.target.value }))}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder={L.taskAnswerPh}
              value={newTask.expectedAnswer}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, expectedAnswer: e.target.value }))
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowTeacherForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold cursor-pointer"
            >
              {L.teacherAddBtn}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSectionFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sectionFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {L.allSections}
          </button>
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSectionFilter(sec.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                sectionFilter === sec.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={L.searchPlaceholder}
              className="pl-9 pr-3 py-1.5 w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-800 dark:text-slate-100"
          >
            <option value="all">{L.allStatuses}</option>
            <option value="todo">{L.todoOnly}</option>
            <option value="done">{L.doneOnly}</option>
          </select>
        </div>
      </div>

      {/* 17 ta Bo'lim Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            17 ta Mustaqil ish bo‘limi (1 bo‘lim = {POINTS_PER_SECTION} bal)
          </div>
          <div className="flex items-center gap-2">
            {!isFilteringAll && (
              <>
                <button
                  type="button"
                  disabled={Number(selectedSection) <= 1}
                  onClick={() =>
                    setSelectedSection((prev) => Math.max(1, Number(prev) - 1))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {L.prevSection}
                </button>
                <button
                  type="button"
                  disabled={Number(selectedSection) >= TOTAL_SECTIONS}
                  onClick={() =>
                    setSelectedSection((prev) =>
                      Math.min(TOTAL_SECTIONS, Number(prev) + 1),
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  {L.nextSection}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setSectionFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
                setSelectedSection((prev) => (prev === 'all' ? 1 : 'all'));
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedSection === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {L.allModulesBtn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9 gap-2">
          {CURATED_TASKS.map((item) => {
            const secUid = `topic-${item.topicId}`;
            const secVerified = workState.verifiedIds.includes(secUid);
            const isActive =
              !isFilteringAll && Number(selectedSection) === item.topicId;
            return (
              <button
                key={secUid}
                type="button"
                onClick={() => {
                  setSectionFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                  setSelectedSection(item.topicId);
                }}
                title={item.title}
                className={`flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                    : secVerified
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">
                  {item.topicId}-{L.sectionWord}
                </span>
                {secVerified && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Assignments Grid */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
          {L.emptyList}
        </div>
      ) : (
        <div
          className={`grid gap-5 ${
            isFilteringAll ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {filteredTasks.map((task) => {
            const isVerified = workState.verifiedIds.includes(task.uid);
            const verifiedDate = workState.timestamps[task.uid];
            const activeMode = modeById[task.uid] || 'curated';
            const genProblem =
              activeMode === 'generated' ? generatedById[task.uid] : null;
            const statementText =
              activeMode === 'generated' && genProblem
                ? genProblem.question
                : task.statement;
            const hintText =
              activeMode === 'generated' && genProblem
                ? `Formula: $${genProblem.formulaHint}$`
                : task.hint;
            const hasAnswerCheck =
              (activeMode === 'generated' && genProblem) ||
              (task.expectedAnswers && task.expectedAnswers.length > 0);
            const isHintOpen = !!openHints[task.uid];
            const isPreview = !!previewNotes[task.uid];
            const fb = checkFeedback[task.uid];
            const savedNote = workState.notes[task.uid] || '';

            return (
              <article
                key={task.uid}
                className={`rounded-2xl border p-5 transition shadow-sm flex flex-col justify-between gap-4 break-inside-avoid ${
                  isVerified
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 text-xs font-bold">
                        <Layers className="w-3.5 h-3.5" />
                        {task.topicId}-{L.sectionWord}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                        {task.deadline}
                      </span>
                      {!task.isCustom && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 text-xs font-bold">
                          {POINTS_PER_SECTION} bal
                        </span>
                      )}
                      {task.isCustom && (
                        <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-bold">
                          O&apos;qituvchi vazifasi
                        </span>
                      )}
                    </div>

                    {isTeacher && task.isCustom && (
                      <div className="flex items-center gap-2 print:hidden">
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomTask(task.uid)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                          title="O'chirish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3
                      className={`font-bold text-slate-900 dark:text-white ${
                        projectorMode ? 'text-xl' : 'text-lg'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {task.topic?.title}
                    </p>
                  </div>

                  {/* Mode switcher: Core task vs Generator */}
                  {!task.isCustom && (
                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={() => handleSwitchVariantMode(task, 'curated')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          activeMode === 'curated'
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {L.curatedTab} ({workState.variant}-variant)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchVariantMode(task, 'generated')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          activeMode === 'generated'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {L.generatedTab}
                      </button>
                      {activeMode === 'generated' && (
                        <button
                          type="button"
                          onClick={() => handleRegenerate(task)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 text-xs font-semibold cursor-pointer hover:bg-cyan-100 dark:hover:bg-cyan-900"
                        >
                          <RefreshCw className="w-3 h-3" />
                          {L.newVariantBtn}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Statement Box */}
                  <div
                    className={`rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 p-4 text-slate-800 dark:text-slate-100 leading-relaxed ${
                      projectorMode ? 'text-lg' : 'text-sm md:text-base'
                    }`}
                  >
                    <RichMath text={statementText} />
                  </div>

                  {/* Collapsible Hint */}
                  {hintText && (
                    <div className="print:hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHints((prev) => ({
                            ...prev,
                            [task.uid]: !prev[task.uid],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {isHintOpen ? L.hideHint : L.showHint}
                      </button>
                      {isHintOpen && (
                        <div className="mt-2 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs md:text-sm text-amber-950 dark:text-amber-100">
                          <RichMath text={hintText} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Answer Auto-check */}
                  {hasAnswerCheck && (
                    <div className="space-y-2 print:hidden">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          readOnly={Boolean(selectedRemoteStudent)}
                          value={workState.answers[task.uid] || ''}
                          onChange={(e) =>
                            handleAnswerChange(task.uid, e.target.value)
                          }
                          placeholder={
                            genProblem?.answerPlaceholder ||
                            task.answerPrompt ||
                            'Javobni kiriting'
                          }
                          className="flex-1 min-w-[180px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleCheckAnswer(task, genProblem)}
                          className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
                        >
                          {L.checkBtn}
                        </button>
                      </div>
                      {fb && (
                        <div
                          className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                            fb.ok
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                          }`}
                        >
                          {fb.msg}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Written Solution Scratchpad */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 print:hidden">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {L.notesLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewNotes((prev) => ({
                            ...prev,
                            [task.uid]: !prev[task.uid],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isPreview ? L.previewOff : L.previewOn}
                      </button>
                    </div>

                    {isPreview ? (
                      <div className="min-h-[84px] rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 p-3 text-sm text-slate-800 dark:text-slate-100">
                        {savedNote ? (
                          <RichMath text={savedNote} />
                        ) : (
                          <span className="text-slate-400 italic">
                            Yechim matni kiritilmagan.
                          </span>
                        )}
                      </div>
                    ) : (
                      <textarea
                        rows={3}
                        readOnly={Boolean(selectedRemoteStudent)}
                        value={savedNote}
                        onChange={(e) => handleNoteChange(task.uid, e.target.value)}
                        placeholder={L.notesPlaceholder}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 print:hidden"
                      />
                    )}

                    {/* Print-only rendered student solution */}
                    {savedNote && (
                      <div className="hidden print:block rounded-lg border border-slate-300 p-3 text-sm text-slate-900 mt-2">
                        <div className="text-xs font-bold text-slate-600 mb-1">
                          Talaba yechimi:
                        </div>
                        <RichMath text={savedNote} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 print:hidden">
                  <div className="flex items-center gap-2">
                    {isTeacher ? (
                      <button
                        type="button"
                        disabled={verifyingUid === task.uid}
                        onClick={() => handleToggleVerified(task)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${
                          isVerified
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isVerified ? L.verifiedUndo : L.markVerified}
                      </button>
                    ) : isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm font-bold">
                        <ShieldCheck className="w-4 h-4" />
                        {L.verifiedBadge}
                        {verifiedDate ? ` (${verifiedDate})` : ''}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAskAi(task, statementText)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-200 text-sm font-semibold transition cursor-pointer"
                  >
                    <Bot className="w-4 h-4" />
                    {L.askAi}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
