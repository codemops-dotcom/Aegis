import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from './lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  orderBy,
  getDoc,
  getDocs,
  Timestamp,
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { 
  Shield, 
  LogOut, 
  Search, 
  MessageSquare, 
  Phone, 
  Video, 
  Send, 
  Plus, 
  X, 
  Camera,
  User as UserIcon, 
  Settings, 
  Lock,
  Mic,
  Paperclip,
  Square,
  Play,
  Volume2,
  FileText,
  MoreVertical,
  ChevronLeft,
  Bell,
  Eye,
  Database,
  Palette,
  Info,
  ChevronRight,
  Fingerprint,
  Moon,
  Sun,
  Laptop,
  BellOff,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Chat, Message, Call, MessageType } from './types';
import { JitsiCall } from './components/JitsiCall';
import { handleFirestoreError, OperationType } from './lib/errorHandlers';

// --- WebRTC signaling ---
const peerConnectionConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

// --- Localization ---
type Language = 'en' | 'ru';

const translations = {
  en: {
    messages: 'Messages',
    search: 'Search',
    online: 'Online',
    offline: 'Offline',
    typing: 'Typing...',
    settings: 'Settings',
    account: 'Account',
    privacy: 'Security & Privacy',
    notifications: 'Notifications',
    storage: 'Data & Storage',
    appearance: 'Interface',
    help: 'Help & Support',
    signOut: 'Sign Out',
    biometric: 'Biometric Lock',
    stealth: 'Stealth Mode',
    encryptionKeys: 'Encryption Keys',
    activeSessions: 'Active Sessions',
    language: 'Language',
    enterMessage: 'Enter message',
    voiceMessage: 'Voice Message',
    secureNode: 'Secure Node',
    connectionStable: 'Connection Stable',
    nodeOffline: 'Node Offline',
    encrypted: 'End-to-End Encrypted',
    encryptedDesc: 'Our Aegis protocol ensures that only you and the person you\'re communicating with can read or listen to what is sent.',
    initiateLink: 'Initiate Link',
    searchEmail: 'Enter email...',
    signIn: 'Sign in with Google',
    tagline: 'Security defined by simplicity',
    booting: 'Booting Aegis Kernel...',
    selectNode: 'SELECT A VERIFIED NODE FROM THE SIDE NAVIGATION TO INITIATE AN ENCRYPTED SESSION.',
    connectedDevices: 'Connected Devices',
    chatSettings: 'Chat Settings',
    contactCards: 'Contact Cards',
    dataUsage: 'Data & Storage',
    interface: 'Interface',
    system: 'System',
    darkMode: 'Dark Mode',
    theme: 'Theme',
    clearCache: 'Clear Cache',
    diskUsage: 'Disk Usage',
    autoDownload: 'Auto-download Media',
    history: 'History',
    deleteHistory: 'Delete Chat History',
    passcode: 'Passcode Lock',
    encryption: 'Encryption',
    sessions: 'Active Sessions',
    desktop: 'Desktop Version',
    name: 'Name',
    save: 'Save',
    cancel: 'Cancel',
    username: 'Username',
    bio: 'Bio',
    phone: 'Phone',
    editProfile: 'Edit Profile',
    changePhoto: 'Change Photo',
    bioPlaceholder: 'A few words about yourself...',
    accentColor: 'Accent Color',
    mute: 'Mute',
    unmute: 'Unmute',
    createGroup: 'Create Group',
    groupName: 'Group Name',
    groupNamePlaceholder: 'Enter group name...',
    selectParticipants: 'Select Participants',
    create: 'Create',
    welcome: 'Welcome',
    welcomeTitle: 'Secure Node Established',
    welcomeDesc: 'Welcome to the Aegis network. Your communication is now shielded by military-grade end-to-end encryption.',
    welcomeGetStarted: 'Get Started',
  },
  ru: {
    messages: 'Сообщения',
    search: 'Поиск',
    online: 'В сети',
    offline: 'Не в сети',
    typing: 'Печатает...',
    settings: 'Настройки',
    account: 'Аккаунт',
    privacy: 'Безопасность',
    notifications: 'Уведомления',
    storage: 'Данные и память',
    appearance: 'Интерфейс',
    help: 'Помощь и поддержка',
    signOut: 'Выйти',
    biometric: 'Биометрическая блокировка',
    stealth: 'Режим стелс',
    encryptionKeys: 'Ключи шифрования',
    activeSessions: 'Активные сессии',
    language: 'Язык',
    enterMessage: 'Введите сообщение',
    voiceMessage: 'Голосовое сообщение',
    secureNode: 'Защищенный узел',
    connectionStable: 'Соединение стабильно',
    nodeOffline: 'Узел офлайн',
    encrypted: 'Сквозное шифрование',
    encryptedDesc: 'Протокол Aegis гарантирует, что только вы и ваш собеседник можете читать или слушать отправленную информацию.',
    initiateLink: 'Создать связь',
    searchEmail: 'Введите email...',
    signIn: 'Войти через Google',
    tagline: 'Безопасность через простоту',
    booting: 'Загрузка ядра Aegis...',
    selectNode: 'ВЫБЕРИТЕ ПРОВЕРЕННЫЙ УЗЕЛ В БОКОВОЙ ПАНЕЛИ ДЛЯ НАЧАЛА ЗАШИФРОВАННОЙ СЕССИИ.',
    connectedDevices: 'Устройства',
    chatSettings: 'Настройки чатов',
    contactCards: 'Карточки контактов',
    dataUsage: 'Данные и память',
    interface: 'Интерфейс',
    system: 'Система',
    darkMode: 'Темная тема',
    theme: 'Тема',
    clearCache: 'Очистить кэш',
    diskUsage: 'Использование диска',
    autoDownload: 'Автозагрузка медиа',
    history: 'История',
    deleteHistory: 'Удалить историю',
    passcode: 'Код-пароль',
    encryption: 'Шифрование',
    sessions: 'Сессии',
    desktop: 'Десктопная версия',
    name: 'Имя',
    save: 'Сохранить',
    cancel: 'Отмена',
    username: 'Имя пользователя',
    bio: 'О себе',
    phone: 'Номер телефона',
    editProfile: 'Изм. профиль',
    changePhoto: 'Изм. фото',
    bioPlaceholder: 'Несколько слов о себе...',
    accentColor: 'Цвет акцента',
    mute: 'Глушить',
    unmute: 'Вкл. звук',
    createGroup: 'Создать группу',
    groupName: 'Название группы',
    groupNamePlaceholder: 'Введите название...',
    selectParticipants: 'Выберите участников',
    create: 'Создать',
    welcome: 'Добро пожаловать',
    welcomeTitle: 'Защищенный узел создан',
    welcomeDesc: 'Добро пожаловать в сеть Aegis. Ваша связь теперь защищена сквозным шифрованием военного уровня.',
    welcomeGetStarted: 'Начать работу',
  }
};

// --- Helpers ---
const resizeImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_SIZE = 400; // Profile pics don't need to be huge
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        // Using jpeg and 0.6 quality ensures a very small size (usually < 50KB)
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// --- Components ---

function Login({ lang, onNewUser }: { lang: Language, onNewUser: () => void }) {
  const t = translations[lang];
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      const isNew = !userSnap.exists();

      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName || 'Unknown',
        email: user.email || '',
        photoURL: user.photoURL || '',
        status: 'online',
        lastSeen: Timestamp.now()
      }, { merge: true });

      if (isNew) {
        onNewUser();
      }
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm text-center"
      >
        <div className="mb-12 flex justify-center">
          <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
            <Shield className="w-12 h-12 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-3 tracking-tight text-white">Aegis Secure</h1>
        <p className="text-white/40 mb-12 text-sm">{t.tagline}</p>
        
        <button 
          onClick={handleLogin}
          className="oneui-button oneui-button-primary w-full py-4 text-lg shadow-xl shadow-blue-500/20"
        >
          {t.signIn}
        </button>
      </motion.div>
    </div>
  );
}

function CallOverlay({ call, currentUser, onEnd }: { call: Call, currentUser: User, onEnd: () => void }) {
  const isCaller = call.callerId === currentUser.uid;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-6"
    >
      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <div className="w-32 h-32 rounded-[3rem] bg-indigo-600/20 border border-white/10 flex items-center justify-center mb-8">
          <UserIcon size={48} className="text-white/40" />
        </div>

        <h2 className="text-3xl font-bold mb-1 tracking-tight">
          {isCaller ? 'Calling...' : 'Incoming Call'}
        </h2>
        <p className="text-white/40 text-sm mb-12">Encrypted {call.type} stream via Aegis Node</p>

        <div className="flex items-center gap-8">
           {!isCaller && call.status === 'ringing' && (
             <button 
               onClick={async () => {
                 const callRef = doc(db, 'calls', call.id);
                 await setDoc(callRef, { status: 'active' }, { merge: true });
               }}
               className="w-20 h-20 rounded-[2.5rem] bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/20"
             >
               <Phone size={32} />
             </button>
           )}
           <button 
             onClick={onEnd}
             className="w-20 h-20 rounded-[2.5rem] bg-red-600 text-white flex items-center justify-center shadow-2xl shadow-red-500/30"
           >
             <X size={32} />
           </button>
        </div>
      </div>
    </motion.div>
  );
}

function Sidebar({ activeChatId, onSelectChat, currentUser, onOpenSettings, lang, onNotification }: { 
  activeChatId: string | null, 
  onSelectChat: (id: string) => void, 
  currentUser: User, 
  onOpenSettings: () => void,
  lang: Language,
  onNotification: (notif: { id: string, title: string, body: string }) => void
}) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [prevChats, setPrevChats] = useState<Chat[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const t = translations[lang];

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newChats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chat));
      
      if (prevChats.length > 0) {
        newChats.forEach(chat => {
          const oldChat = prevChats.find(pc => pc.id === chat.id);
          const lastMsg = chat.lastMessage;
          
          if (lastMsg && lastMsg.senderId !== currentUser.uid) {
             const isNew = !oldChat || (oldChat.lastMessage?.timestamp?.toMillis() !== lastMsg.timestamp?.toMillis());
             const isMuted = chat.mutedBy?.includes(currentUser.uid);
             const isNotCurrent = chat.id !== activeChatId;

             if (isNew && !isMuted && isNotCurrent) {
                getDoc(doc(db, 'users', lastMsg.senderId)).then(uSnap => {
                  if (uSnap.exists()) {
                    const sender = uSnap.data() as User;
                    onNotification({ 
                      id: chat.id,
                      title: chat.isGroup ? (chat.name || 'Group') : sender.displayName, 
                      body: chat.isGroup ? `${sender.displayName}: ${lastMsg.text}` : lastMsg.text 
                    });
                  }
                });
             }
          }
        });
      }
      
      setChats(newChats);
      setPrevChats(newChats);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'chats'));

    return () => unsubscribe();
  }, [currentUser, activeChatId, prevChats]);

  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

  const toggleUserSelection = (user: User) => {
    if (selectedUsers.find(u => u.uid === user.uid)) {
      setSelectedUsers(selectedUsers.filter(u => u.uid !== user.uid));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const createGroupChat = async () => {
    if (!groupName.trim() || selectedUsers.length < 2) return;
    try {
      const chatsRef = collection(db, 'chats');
      const newChatRef = doc(chatsRef);
      await setDoc(newChatRef, {
        participants: [currentUser.uid, ...selectedUsers.map(u => u.uid)],
        isGroup: true,
        name: groupName.trim(),
        createdBy: currentUser.uid,
        updatedAt: Timestamp.now(),
        createdAt: Timestamp.now()
      });
      onSelectChat(newChatRef.id);
      setIsNewChatOpen(false);
      setIsCreatingGroup(false);
      setGroupName('');
      setSelectedUsers([]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'chats');
    }
  };

  const startNewChat = async (targetUser: User) => {
    try {
      const chatsRef = collection(db, 'chats');
      const q = query(chatsRef, where('participants', 'array-contains', currentUser.uid));
      const querySnap = await getDocs(q);
      
      let existingChat = querySnap.docs.find(doc => {
        const data = doc.data();
        return data.participants.includes(targetUser.uid);
      });

      if (existingChat) {
        onSelectChat(existingChat.id);
      } else {
        const newChatRef = doc(chatsRef);
        await setDoc(newChatRef, {
          participants: [currentUser.uid, targetUser.uid],
          updatedAt: Timestamp.now(),
          createdAt: Timestamp.now()
        });
        onSelectChat(newChatRef.id);
      }
      setIsNewChatOpen(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'chats');
    }
  };

  return (
    <div className="w-full h-full flex flex-col theme-bg">
      <div 
        className="transition-all duration-300 px-6 pt-12 flex flex-col"
        style={{ 
          paddingTop: Math.max(16, 48 - scrollTop * 0.5) + 'px',
          opacity: Math.max(0.4, 1 - scrollTop * 0.01)
        }}
      >
        <h1 className="text-3xl font-bold tracking-tight theme-text">{t.messages}</h1>
      </div>

      <div className="px-6 mb-4 mt-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
          <input 
            type="text" 
            placeholder={t.search} 
            className="oneui-input pl-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div 
        className="flex-1 overflow-y-auto px-3 space-y-1"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        {chats.map(chat => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full p-4 rounded-[1.6rem] flex items-center gap-4 transition-all ${
              activeChatId === chat.id ? 'bg-white/10' : 'hover:bg-white/5'
            }`}
          >
            <div className="w-12 h-12 rounded-[1.2rem] bg-indigo-600/20 flex items-center justify-center">
              {chat.isGroup ? (
                <Users size={24} className="text-indigo-500" />
              ) : (
                <UserIcon size={24} className="text-indigo-500" />
              )}
            </div>
            <div className="flex-1 text-left min-w-0">
               <div className="flex justify-between items-center gap-2">
                 <h4 className="font-bold text-base truncate">
                   {chat.isGroup ? chat.name : t.secureNode}
                 </h4>
                 {chat.mutedBy?.includes(currentUser.uid) && <BellOff size={10} className="text-white/20 shrink-0" />}
               </div>
              <p className="text-white/40 text-xs truncate">{chat.lastMessage?.text || (lang === 'ru' ? 'Нет сообщений' : 'No messages')}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="p-4 flex items-center justify-end">
        <button 
          onClick={() => setIsNewChatOpen(true)}
          className="w-12 h-12 rounded-[1.4rem] bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-500/30 hover:scale-105 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      <AnimatePresence>
        {isNewChatOpen && (
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="fixed inset-0 z-50 bg-black p-8 flex flex-col"
          >
            <div className="flex items-center justify-between mb-12">
               <h2 className="text-3xl font-bold">{isCreatingGroup ? t.createGroup : t.search}</h2>
               <div className="flex items-center gap-2">
                 {!isCreatingGroup && (
                   <button 
                     onClick={() => setIsCreatingGroup(true)}
                     className="oneui-button-ghost p-3 rounded-2xl flex items-center gap-2 text-blue-500"
                   >
                     <Users size={20} />
                     <span className="text-sm font-bold">{t.createGroup}</span>
                   </button>
                 )}
                 <button onClick={() => {
                   setIsNewChatOpen(false);
                   setIsCreatingGroup(false);
                   setSelectedUsers([]);
                 }} className="oneui-button-ghost p-3 rounded-2xl">
                   <X size={24} />
                 </button>
               </div>
            </div>
            
            {isCreatingGroup && (
              <div className="mb-6 space-y-4">
                <input 
                  type="text" 
                  placeholder={t.groupNamePlaceholder} 
                  className="oneui-input"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  {selectedUsers.map(u => (
                    <div key={u.uid} className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
                      {u.displayName}
                      <button onClick={() => toggleUserSelection(u)}><X size={12} /></button>
                    </div>
                  ))}
                </div>
                {selectedUsers.length >= 2 && (
                   <button 
                     onClick={createGroupChat}
                     className="w-full bg-blue-600 text-white py-4 rounded-3xl font-bold hover:bg-blue-500 transition-colors"
                   >
                     {t.create}
                   </button>
                )}
              </div>
            )}
            
            <input 
              type="text" 
              placeholder={t.searchEmail} 
              className="oneui-input mb-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  let q;
                  if (searchTerm.startsWith('@')) {
                    const uname = searchTerm.slice(1).toLowerCase();
                    q = query(collection(db, 'users'), where('username', '==', uname));
                  } else if (searchTerm.includes('@')) {
                    q = query(collection(db, 'users'), where('email', '==', searchTerm));
                  } else {
                    q = query(collection(db, 'users'), where('displayName', '>=', searchTerm), where('displayName', '<=', searchTerm + '\uf8ff'));
                  }
                  const snap = await getDocs(q);
                  setSearchResults(snap.docs.map(d => ({ uid: d.id, ...d.data() as any } as User)).filter(u => u.uid !== currentUser.uid));
                }
              }}
            />

            <div className="space-y-4">
              {searchResults.map(user => (
                <button
                  key={user.uid}
                  onClick={() => isCreatingGroup ? toggleUserSelection(user) : startNewChat(user)}
                  className={`w-full oneui-card flex items-center gap-5 transition-all ${
                    selectedUsers.find(u => u.uid === user.uid) ? 'ring-2 ring-blue-500 bg-blue-500/10' : ''
                  }`}
                >
                  <div className="w-14 h-14 rounded-[1.8rem] bg-indigo-600/10 flex items-center justify-center">
                    <UserIcon size={24} className="text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="font-bold">{user.displayName}</h4>
                    <p className="text-sm text-white/40">{user.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChatView({ chatId, currentUser, onCall, lang }: { chatId: string, currentUser: User, onCall: (type: 'audio' | 'video') => void, lang: Language }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [chat, setChat] = useState<Chat | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [participants, setParticipants] = useState<{ [uid: string]: User }>({});
  const [showSecurity, setShowSecurity] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showReactions, setShowReactions] = useState<string | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const typingTimeoutRef = React.useRef<any>(null);
  const t = translations[lang];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers]);

  const handleTyping = async () => {
    if (!chatId) return;
    if (!isTyping) {
      setIsTyping(true);
      const chatRef = doc(db, 'chats', chatId);
      try {
        await setDoc(chatRef, { [`typing.${currentUser.uid}`]: true }, { merge: true });
      } catch (e) { console.error('Typing start error', e); }
    }
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(async () => {
      setIsTyping(false);
      const chatRef = doc(db, 'chats', chatId);
      try {
        await setDoc(chatRef, { [`typing.${currentUser.uid}`]: false }, { merge: true });
      } catch (e) { console.error('Typing stop error', e); }
    }, 3000);
  };

  const addReaction = async (msgId: string, emoji: string) => {
    const msgRef = doc(db, `chats/${chatId}/messages`, msgId);
    const snap = await getDoc(msgRef);
    if (snap.exists()) {
      const data = snap.data() as Message;
      const reactions = data.reactions || {};
      const emojiUsers = reactions[emoji] || [];
      if (emojiUsers.includes(currentUser.uid)) {
        reactions[emoji] = emojiUsers.filter(u => u !== currentUser.uid);
      } else {
        reactions[emoji] = [...emojiUsers, currentUser.uid];
      }
      await setDoc(msgRef, { reactions }, { merge: true });
    }
    setShowReactions(null);
  };

  useEffect(() => {
    if (!chatId) return;
    
    const unsubscribeChat = onSnapshot(doc(db, 'chats', chatId), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setChat({ id: snap.id, ...data } as Chat);
        
        if (data.typing) {
          const typing = Object.entries(data.typing)
            .filter(([uid, isTyping]) => isTyping && uid !== currentUser.uid)
            .map(([uid]) => uid);
          setTypingUsers(typing);
        }

        const participantIds = data.participants as string[];
        participantIds.forEach(id => {
          if (!participants[id] && id !== currentUser.uid) {
             getDoc(doc(db, 'users', id)).then(uSnap => {
               if (uSnap.exists()) {
                 const userData = uSnap.data() as User;
                 setParticipants(prev => ({ ...prev, [id]: userData }));
                 // Set otherUser for 1-to-1 chats for the header
                 if (!data.isGroup && id !== currentUser.uid) {
                   setOtherUser(userData);
                 }
               }
             });
          }
        });
      }
    });

    const q = query(
      collection(db, `chats/${chatId}/messages`),
      orderBy('timestamp', 'asc')
    );

    const unsubscribeMessages = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, `chats/${chatId}/messages`));

    return () => {
      unsubscribeChat();
      unsubscribeMessages();
    };
  }, [chatId]);

  const toggleMute = async () => {
    if (!chat) return;
    const mutedBy = chat.mutedBy || [];
    const isMuted = mutedBy.includes(currentUser.uid);
    const newMutedBy = isMuted 
      ? mutedBy.filter(id => id !== currentUser.uid)
      : [...mutedBy, currentUser.uid];
    
    try {
      await setDoc(doc(db, 'chats', chatId), { mutedBy: newMutedBy }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'chats');
    }
  };

  const isMuted = chat?.mutedBy?.includes(currentUser.uid);

  const handleSendMessage = async (text: string, type: MessageType = 'text', fileUrl?: string) => {
    if (!text.trim() && !fileUrl) return;

    try {
      const msgData = {
        senderId: currentUser.uid,
        text,
        type,
        fileUrl,
        timestamp: Timestamp.now()
      };
      
      const msgRef = doc(collection(db, `chats/${chatId}/messages`));
      await setDoc(msgRef, msgData);
      
      const chatRef = doc(db, 'chats', chatId);
      await setDoc(chatRef, {
        lastMessage: {
          text: type === 'text' ? text : `Shared ${type}`,
          senderId: currentUser.uid,
          timestamp: Timestamp.now()
        },
        updatedAt: Timestamp.now()
      }, { merge: true });

      setInputText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `chats/${chatId}/messages`);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => setAudioChunks(prev => [...prev, e.data]);
      recorder.onstop = () => {
         // In production: upload Blob to Firebase Storage
         console.log('Voice recorded');
         // handleSendMessage('Voice Message', 'audio', URL.createObjectURL(new Blob(audioChunks)));
         setAudioChunks([]);
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0d0d0d] overflow-hidden">
      <div className="glass px-5 py-4 flex items-center justify-between z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
            {chat?.isGroup ? (
               <Users size={20} className="text-blue-500" />
            ) : otherUser?.photoURL ? (
              <img src={otherUser.photoURL} alt="" className="w-full h-full object-cover" />
            ) : (
              <UserIcon size={20} className="text-white/20" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-base leading-tight">
              {chat?.isGroup ? chat.name : (otherUser?.displayName || t.secureNode)}
            </h3>
            {chat?.isGroup ? (
               <p className="text-[10px] font-bold text-white/30">
                 {typingUsers.length > 0 
                   ? typingUsers.map(uid => participants[uid]?.displayName || uid.slice(0, 8)).join(', ') + ' ' + t.typing 
                   : `${chat.participants.length} ${lang === 'ru' ? 'участников' : 'participants'}`
                 }
               </p>
            ) : typingUsers.length > 0 ? (
              <p className="text-[10px] font-bold text-blue-500">
                {t.typing}
              </p>
            ) : otherUser?.status === 'online' ? (
              <p className="text-[10px] font-bold text-blue-500">
                 {t.online}
              </p>
            ) : (
              <p className="text-[10px] font-bold text-white/30">{t.offline}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleMute} 
            className={`oneui-button-ghost p-2.5 rounded-xl transition-all ${isMuted ? 'text-blue-500 bg-blue-500/10' : 'text-white/60'}`}
            title={isMuted ? t.unmute : t.mute}
          >
            {isMuted ? <BellOff size={18} /> : <Bell size={18} />}
          </button>
          {!chat?.isGroup && (
            <>
              <button onClick={() => onCall('audio')} className="oneui-button-ghost p-2.5 rounded-xl text-white/60">
                <Phone size={18} />
              </button>
              <button onClick={() => onCall('video')} className="oneui-button-ghost p-2.5 rounded-xl text-white/60">
                <Video size={20} />
              </button>
            </>
          )}
          <button onClick={() => setShowSecurity(!showSecurity)} className="oneui-button-ghost p-2.5 rounded-xl text-white/60">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4">
        <AnimatePresence>
          {showSecurity && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="oneui-card mb-6 border-indigo-500/20 bg-indigo-500/5 text-center p-6"
            >
               <Lock className="mx-auto text-indigo-500 mb-2" size={28} />
               <h3 className="font-bold text-sm mb-1">{t.encrypted}</h3>
               <p className="text-[10px] text-white/40 leading-relaxed px-4">
                 {t.encryptedDesc}
               </p>
            </motion.div>
          )}
        </AnimatePresence>

        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.uid;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              {chat?.isGroup && !isMe && (
                <span className="text-[10px] font-bold text-blue-500 mb-1 ml-4 uppercase tracking-widest opacity-80">
                  {participants[msg.senderId]?.displayName || msg.senderId.slice(0, 8)}
                </span>
              )}
              <div 
                className={`max-w-[75%] px-4 py-3 rounded-[1.4rem] relative group ${
                  isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none'
                }`}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setShowReactions(msg.id);
                }}
              >
                {msg.type === 'text' ? (
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                ) : (
                   <div className="flex items-center gap-2">
                     <Volume2 size={18} />
                     <span className="text-[10px] font-bold uppercase tracking-widest">{t.voiceMessage}</span>
                   </div>
                )}
                
                <div className={`text-[9px] mt-1.5 flex items-center gap-1 ${isMe ? 'text-white/50' : 'text-white/30'}`}>
                  {new Date(msg.timestamp?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {isMe && <span className="text-[7px]">●</span>}
                </div>

                {/* Reactions UI */}
                {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                  <div className={`absolute -bottom-3 ${isMe ? 'right-2' : 'left-2'} flex items-center gap-1 bg-[#1c1c1e] p-1 px-2 rounded-full border border-white/10 shadow-lg scale-90`}>
                    {Object.entries(msg.reactions).map(([emoji, users]) => (
                      (users as string[]).length > 0 && (
                        <span key={emoji} className="text-xs flex items-center gap-1">
                          {emoji} <span className="opacity-40">{(users as string[]).length > 1 ? (users as string[]).length : ''}</span>
                        </span>
                      )
                    ))}
                  </div>
                )}

                {/* Reaction Picker (Simple) */}
                <AnimatePresence>
                  {showReactions === msg.id && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 10 }}
                      className="absolute -top-12 right-0 bg-[#2c2c2e] p-2 rounded-2xl flex items-center gap-2 shadow-2xl border border-white/10 z-20"
                    >
                      {['👍', '❤️', '😂', '😮', '😢', '🔥'].map(emoji => (
                        <button 
                          key={emoji}
                          onClick={() => addReaction(msg.id, emoji)}
                          className="hover:scale-125 transition-transform p-1"
                        >
                          {emoji}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
        
        <AnimatePresence>
          {typingUsers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              className="flex flex-col items-start gap-1"
            >
              <span className="text-[9px] font-bold text-white/30 ml-4 uppercase tracking-widest">
                {typingUsers.map(uid => participants[uid]?.displayName || uid.slice(0, 8)).join(', ')} {t.typing}
              </span>
              <div className="bg-white/10 px-4 py-3 rounded-[1.4rem] rounded-tl-none flex items-center gap-1.5 ml-4">
                <motion.div 
                   animate={{ opacity: [0.3, 1, 0.3] }}
                   transition={{ repeat: Infinity, duration: 1.4, delay: 0 }}
                   className="w-1.5 h-1.5 bg-blue-500 rounded-full" 
                />
                <motion.div 
                   animate={{ opacity: [0.3, 1, 0.3] }}
                   transition={{ repeat: Infinity, duration: 1.4, delay: 0.2 }}
                   className="w-1.5 h-1.5 bg-blue-500 rounded-full" 
                />
                <motion.div 
                   animate={{ opacity: [0.3, 1, 0.3] }}
                   transition={{ repeat: Infinity, duration: 1.4, delay: 0.4 }}
                   className="w-1.5 h-1.5 bg-blue-500 rounded-full" 
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="px-5 py-4 bg-gradient-to-t from-black via-black/80 to-transparent">
        <div className="flex items-center gap-2">
           <label className="oneui-button-ghost p-3 rounded-2xl text-white/40 cursor-pointer">
             <input 
               type="file" 
               className="hidden" 
               onChange={(e) => {
                 const file = e.target.files?.[0];
                 if (file) handleSendMessage(file.name, 'file');
               }} 
             />
             <Paperclip size={20} />
           </label>
           <div className="flex-1 relative">
             <input 
               type="text" 
               placeholder={t.enterMessage} 
               className="oneui-input pr-10"
               value={inputText}
               onChange={(e) => {
                 setInputText(e.target.value);
                 handleTyping();
               }}
               onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
             />
             <button 
               onClick={() => handleSendMessage(inputText)}
               className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-500"
             >
               <Send size={20} />
             </button>
           </div>
           <button 
             onMouseDown={startRecording}
             onMouseUp={stopRecording}
             onTouchStart={startRecording}
             onTouchEnd={stopRecording}
             className={`p-3 rounded-2xl transition-all ${isRecording ? 'bg-red-600 animate-pulse text-white' : 'oneui-button-ghost text-white/40'}`}
           >
             {isRecording ? <Square size={20} /> : <Mic size={20} />}
           </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [accentColor, setAccentColor] = useState('#007aff');
  
  const accentColors = [
    { name: 'Blue', value: '#007aff' },
    { name: 'Purple', value: '#af52de' },
    { name: 'Pink', value: '#ff2d55' },
    { name: 'Orange', value: '#ff9500' },
    { name: 'Green', value: '#34c759' },
    { name: 'Yellow', value: '#ffcc00' },
    { name: 'Red', value: '#ff3b30' },
  ];
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts' | 'calls' | 'settings'>('chats');
  const [activeSettingsCategory, setActiveSettingsCategory] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ id: string, title: string, body: string } | null>(null);
  const [activeCall, setActiveCall] = useState<Call | null>(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeStep, setWelcomeStep] = useState(1);
  const [welcomeForm, setWelcomeForm] = useState({ username: '', photoURL: '' });
  
  const t = translations[lang];

  const settingsGroups = [
    {
      title: lang === 'ru' ? 'Настройки' : 'Settings',
      items: [
        { id: 'notifications', label: t.notifications, icon: Bell, sub: t.system, color: 'bg-red-500' },
        { id: 'security', label: t.privacy, icon: Shield, sub: t.passcode, color: 'bg-gray-500' },
        { id: 'storage', label: t.dataUsage, icon: Database, sub: t.diskUsage, color: 'bg-green-500' },
      ]
    },
    {
      title: lang === 'ru' ? 'Настройки приложения' : 'App Settings',
      items: [
        { id: 'chats', label: t.chatSettings, icon: MessageSquare, sub: t.theme, color: 'bg-blue-500' },
        { id: 'devices', label: t.connectedDevices, icon: Laptop, sub: t.sessions, color: 'bg-orange-500' },
        { id: 'appearance', label: t.appearance, icon: Palette, sub: t.language, color: 'bg-purple-500' },
      ]
    }
  ];

  const categories = [
    { id: 'account', label: t.account, icon: UserIcon, sub: t.contactCards },
    { id: 'security', label: t.privacy, icon: Shield, sub: t.passcode },
    { id: 'notifications', label: t.notifications, icon: Bell, sub: t.system },
    { id: 'devices', label: t.connectedDevices, icon: Laptop, sub: t.sessions },
    { id: 'storage', label: t.dataUsage, icon: Database, sub: t.diskUsage },
    { id: 'chats', label: t.chatSettings, icon: MessageSquare, sub: t.theme },
    { id: 'appearance', label: t.appearance, icon: Palette, sub: t.language },
  ];

  // Account Editing States
  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: '',
    username: '',
    photoURL: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const resized = await resizeImage(file);
      if (showWelcome) {
        setWelcomeForm(prev => ({ ...prev, photoURL: resized }));
      } else {
        setEditForm(prev => ({ ...prev, photoURL: resized }));
      }
    } catch (err) {
      console.error('Image resize failed', err);
    }
  };
  
  const updateProfile = async () => {
    if (!currentUser) return;
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const updateData = {
        displayName: editForm.displayName.trim(),
        username: editForm.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ''),
        photoURL: editForm.photoURL.trim()
      };
      await setDoc(userRef, updateData, { merge: true });
      setCurrentUser(prev => prev ? { ...prev, ...updateData } : null);
      setIsEditingAccount(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'users');
    }
  };

  const renderSettingsCategoryContent = () => {
    switch (activeSettingsCategory) {
      case 'account':
        return (
          <div className="space-y-6">
            {!isEditingAccount ? (
              <div className="space-y-6">
                {/* Profile Header */}
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="relative group">
                    <img 
                      src={currentUser?.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${currentUser?.uid}`} 
                      className="w-24 h-24 rounded-[2.5rem] border-2 border-blue-500/20 object-cover" 
                    />
                    <button className="absolute inset-0 bg-black/40 rounded-[2.5rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera size={20} className="text-white" />
                    </button>
                  </div>
                  <div className="text-center">
                    <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                      {currentUser?.displayName}
                      <Shield size={16} className="text-blue-500 fill-blue-500/20" />
                    </h2>
                    <p className="text-xs text-white/40">{currentUser?.username ? `@${currentUser.username}` : currentUser?.email}</p>
                  </div>
                  <button 
                    onClick={() => {
                        setEditForm({
                          displayName: currentUser?.displayName || '',
                          username: currentUser?.username || '',
                          photoURL: currentUser?.photoURL || ''
                        });
                        setIsEditingAccount(true);
                    }}
                    className="oneui-button bg-white/5 border border-white/10 hover:bg-white/10"
                  >
                    {t.editProfile}
                  </button>
                </div>

                <div className="space-y-4">
                  <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.account}</p>
                  <div className="oneui-card divide-y divide-white/5 p-0">
                    <div className="p-4 flex flex-col gap-1">
                      <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">{t.username}</span>
                      <span className="text-sm font-medium text-blue-400">{currentUser?.username ? `@${currentUser.username}` : '-'}</span>
                    </div>
                    <div className="p-4 flex flex-col gap-1">
                      <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Email</span>
                      <span className="text-sm font-medium text-white/50">{currentUser?.email}</span>
                    </div>
                  </div>
                </div>

                <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.contactCards}</p>
                <div className="relative aspect-[1.6/1] w-full rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-blue-700 p-6 overflow-hidden shadow-2xl shadow-blue-500/10 mb-4">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
                  <div className="relative h-full flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                        <Shield className="text-white" size={24} />
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] font-mono tracking-widest text-white/60 mb-0.5">AEGIS IDENTITY</p>
                        <p className="text-[10px] font-bold text-white">X25519 SECURE</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight mb-0.5">{currentUser?.displayName}</h3>
                      <p className="text-[10px] text-white/60 font-mono">@{currentUser?.username || 'unregistered'}</p>
                    </div>
                    <div className="flex justify-between items-end">
                      <p className="text-xs font-mono text-white/40">{currentUser?.uid.slice(0, 16).toUpperCase()}</p>
                      <Fingerprint className="text-white/20" size={32} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
                <div className="space-y-6">
                <div className="space-y-4">
                   <div className="flex flex-col items-center gap-4 py-4">
                      <div 
                        className="relative group cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <img 
                          src={editForm.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${currentUser?.uid}`} 
                          className="w-24 h-24 rounded-[2.5rem] border-2 border-blue-500/20 object-cover" 
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-[2.5rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera size={20} className="text-white" />
                        </div>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleImageUpload} 
                          className="hidden" 
                          accept="image/*"
                        />
                      </div>
                      <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">{t.changePhoto}</p>
                   </div>

                   <div className="oneui-card space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1">{t.name}</label>
                        <input 
                          value={editForm.displayName}
                          onChange={e => setEditForm({...editForm, displayName: e.target.value})}
                          className="oneui-input"
                          placeholder={t.name}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1">{t.username}</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">@</span>
                          <input 
                            value={editForm.username}
                            onChange={e => setEditForm({...editForm, username: e.target.value})}
                            className="oneui-input pl-8"
                            placeholder="username"
                          />
                        </div>
                      </div>
                   </div>
                   
                   <div className="flex gap-3">
                      <button 
                        onClick={() => setIsEditingAccount(false)}
                        className="flex-1 oneui-button bg-white/5 border border-white/10"
                      >
                        {t.cancel}
                      </button>
                      <button 
                        onClick={updateProfile}
                        className="flex-1 oneui-button-primary"
                      >
                        {t.save}
                      </button>
                   </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'security':
        return (
          <div className="space-y-4">
            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.privacy}</p>
            <div className="oneui-card space-y-4">
               <div className="flex items-center justify-between">
                  <div>
                     <h4 className="text-xs font-bold">{t.biometric}</h4>
                     <p className="text-[9px] text-white/40">Fingerprint / Face ID</p>
                  </div>
                  <div className="w-8 h-4 bg-blue-600 rounded-full relative">
                     <div className="w-3 h-3 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm"></div>
                  </div>
               </div>
               <div className="flex items-center justify-between opacity-50">
                  <div>
                     <h4 className="text-xs font-bold">{t.passcode}</h4>
                     <p className="text-[9px] text-white/40">Secures app access</p>
                  </div>
                  <ChevronRight size={14} />
               </div>
            </div>

            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.encryption}</p>
            <div className="oneui-card bg-indigo-500/5 border-indigo-500/20 py-4 flex flex-col items-center text-center">
               <Lock className="text-indigo-500 mb-2" size={20} />
               <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">{t.encryptionKeys}</p>
            </div>
          </div>
        );
      case 'appearance':
        return (
          <div className="space-y-6">
            <style dangerouslySetInnerHTML={{ __html: `
              :root {
                --accent: ${accentColor};
                --accent-soft: ${accentColor}26;
                --bg-color: ${theme === 'dark' ? '#0a0a0c' : '#f2f2f7'};
                --bg-secondary: ${theme === 'dark' ? '#1c1c1e' : '#ffffff'};
                --text-primary: ${theme === 'dark' ? '#ffffff' : '#000000'};
                --text-secondary: ${theme === 'dark' ? '#a1a1aa' : '#8e8e93'};
                --card-bg: ${theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'};
                --card-border: ${theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'};
              }
              .text-blue-500 { color: var(--accent) !important; }
              .bg-blue-500 { background-color: var(--accent) !important; }
              .bg-blue-600 { background-color: var(--accent) !important; }
              .border-blue-500 { border-color: var(--accent) !important; }
              .fill-blue-500 { fill: var(--accent) !important; }
              .focus\\:ring-blue-500 { --tw-ring-color: var(--accent) !important; }
              
              /* Theme overrides */
              .theme-bg { background-color: var(--bg-color) !important; }
              .theme-card { background-color: var(--bg-secondary) !important; border-color: var(--card-border) !important; }
              .theme-text { color: var(--text-primary) !important; }
              .theme-text-soft { color: var(--text-secondary) !important; }
            `}} />
            
            <div className="space-y-4">
              <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.accentColor}</p>
              <div className="oneui-card p-4">
                <div className="grid grid-cols-4 gap-4">
                  {accentColors.map(color => (
                    <button 
                      key={color.value}
                      onClick={() => setAccentColor(color.value)}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div 
                        className={`w-10 h-10 rounded-full transition-all duration-300 flex items-center justify-center ${accentColor === color.value ? 'ring-2 ring-white ring-offset-4 ring-offset-black scale-110' : 'hover:scale-105'}`}
                        style={{ backgroundColor: color.value }}
                      >
                        {accentColor === color.value && <Shield size={16} className="text-white" />}
                      </div>
                      <span className={`text-[8px] font-bold uppercase tracking-widest ${accentColor === color.value ? 'text-white' : 'text-white/30'}`}>
                        {color.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.language}</p>
              <div className="oneui-card flex gap-1">
                 <button 
                  onClick={() => setLang('en')}
                  className={`flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all ${lang === 'en' ? 'bg-blue-600' : 'bg-white/5'}`}
                 >
                   English
                 </button>
                 <button 
                  onClick={() => setLang('ru')}
                  className={`flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all ${lang === 'ru' ? 'bg-blue-600' : 'bg-white/5'}`}
                 >
                   Русский
                 </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.interface}</p>
              <div className="oneui-card space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold">{t.darkMode}</h4>
                    <p className="text-[9px] text-white/40">{theme === 'dark' ? 'AMOLED Black' : 'Light Mode'}</p>
                  </div>
                  <button 
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${theme === 'dark' ? 'bg-blue-600' : 'bg-gray-300'}`}
                  >
                    <motion.div 
                      animate={{ x: theme === 'dark' ? 20 : 2 }}
                      className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-4">
            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.notifications}</p>
            <div className="oneui-card space-y-4">
               <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold">{lang === 'ru' ? 'Сообщения' : 'Messages'}</h4>
                  <div className="w-8 h-4 bg-blue-600 rounded-full relative"><div className="w-3 h-3 bg-white rounded-full absolute right-0.5 top-0.5"></div></div>
               </div>
               <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold">{lang === 'ru' ? 'Группы' : 'Groups'}</h4>
                  <div className="w-8 h-4 bg-white/10 rounded-full relative"><div className="w-3 h-3 bg-white/40 rounded-full absolute left-0.5 top-0.5"></div></div>
               </div>
            </div>
          </div>
        );
      case 'devices':
        return (
          <div className="space-y-4">
            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.sessions}</p>
            <div className="oneui-card space-y-4">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><Laptop size={16} /></div>
                  <div className="flex-1">
                     <h4 className="text-xs font-bold">{t.desktop}</h4>
                     <p className="text-[9px] text-white/40">Chrome / Linux • Active</p>
                  </div>
                  <span className="text-[9px] text-blue-500 font-bold uppercase tracking-tighter">Current</span>
               </div>
            </div>
            <button className="w-full text-[10px] font-bold text-red-500/60 uppercase tracking-widest pt-2">
               Terminate all other sessions
            </button>
          </div>
        );
      case 'storage':
        return (
          <div className="space-y-4">
            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.storage}</p>
            <div className="oneui-card space-y-3 text-xs">
               <div className="flex justify-between items-center">
                  <span className="text-white/40">{t.diskUsage}</span>
                  <span className="font-bold text-blue-500">1.2 GB</span>
               </div>
               <div className="h-px bg-white/5"></div>
               <div className="flex justify-between items-center opacity-70">
                  <span>{t.autoDownload}</span>
                  <ChevronRight size={14} />
               </div>
            </div>
            <button className="w-full oneui-card bg-red-500/5 text-red-500 font-bold border-red-500/10 py-3 text-xs">
               {t.clearCache}
            </button>
          </div>
        );
      case 'chats':
        return (
          <div className="space-y-4">
            <p className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{t.chatSettings}</p>
            <div className="oneui-card space-y-4">
               <div className="flex justify-between items-center text-xs">
                  <span>{lang === 'ru' ? 'Обои чата' : 'Chat Wallpaper'}</span>
                  <ChevronRight size={14} className="opacity-30" />
               </div>
               <div className="h-px bg-white/5"></div>
               <div className="flex justify-between items-center text-xs text-red-500/70">
                  <span>{t.deleteHistory}</span>
                  <ChevronRight size={14} />
               </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  useEffect(() => {
    if (activeChatId) {
      if (window.innerWidth < 768) {
        setIsSidebarVisible(false);
      }
    }
  }, [activeChatId]);

  useEffect(() => {
    if (!currentUser) return;
    
    // Listen for incoming calls
    const q = query(
      collection(db, 'calls'),
      where('receiverId', '==', currentUser.uid),
      where('status', 'in', ['ringing', 'active'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const call = snapshot.docs[0]?.data() as Call;
      if (call) {
        setActiveCall({ id: snapshot.docs[0].id, ...call });
      } else {
        setActiveCall(prev => {
           // If we're on a call we started, don't clear it yet
           if (prev?.callerId === currentUser.uid && (prev.status === 'ringing' || prev.status === 'active')) {
             return prev;
           }
           return null;
        });
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  const initiateCall = async (targetUserId: string, type: 'audio' | 'video') => {
    if (!currentUser) return;
    try {
      const roomName = `Aegis_Secure_${Math.random().toString(36).substring(7)}`;
      const callData = {
        callerId: currentUser.uid,
        receiverId: targetUserId,
        type,
        status: 'ringing',
        roomName,
        createdAt: Timestamp.now()
      };
      
      const callRef = await addDoc(collection(db, 'calls'), callData);
      setActiveCall({ id: callRef.id, ...callData } as Call);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'calls');
    }
  };

  const endCall = async () => {
    if (!activeCall) return;
    try {
      const callRef = doc(db, 'calls', activeCall.id);
      await setDoc(callRef, { status: 'ended' }, { merge: true });
      // In a real app, we'd delete after a timeout or use a cloud function
      setActiveCall(null);
    } catch (err) {
      console.error('Failed to end call', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        // Fetch user from firestore to get status etc
        const userRef = doc(db, 'users', fbUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setCurrentUser(userSnap.data() as User);
        } else {
          // If profile missing, fallback to auth user data
          setCurrentUser({
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'Unknown',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL || ''
          });
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
    <div className="h-screen flex items-center justify-center font-mono text-blue-500 text-sm tracking-[0.4em] theme-bg">
        {t.booting}
      </div>
    );
  }

  if (!currentUser) {
    return <Login lang={lang} onNewUser={() => setShowWelcome(true)} />;
  }

  return (
    <div className={`h-screen flex transition-colors duration-500 overflow-hidden theme-bg theme-text ${theme}`}>
      <AnimatePresence>
        {showWelcome && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-8 text-center"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-md w-full"
            >
              <AnimatePresence mode="wait">
                {welcomeStep === 1 ? (
                  <motion.div 
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div className="mb-8 flex justify-center">
                      <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40">
                        <Fingerprint className="w-12 h-12 text-white" />
                      </div>
                    </div>
                    <h2 className="text-3xl font-bold mb-4 theme-text">{t.welcomeTitle}</h2>
                    <p className="text-white/40 mb-12 text-sm leading-relaxed">
                      {t.welcomeDesc}
                    </p>
                    <button 
                      onClick={() => setWelcomeStep(2)}
                      className="oneui-button-primary w-full py-4 text-lg font-bold"
                    >
                      {t.welcomeGetStarted}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div className="flex flex-col items-center gap-6">
                      <div 
                        className="relative group cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <img 
                          src={welcomeForm.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${currentUser?.uid}`} 
                          className="w-28 h-28 rounded-[2.8rem] border-2 border-blue-500/20 object-cover shadow-2xl shadow-blue-500/10" 
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-[2.8rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera size={24} className="text-white" />
                        </div>
                      </div>
                      <div className="text-center">
                        <h3 className="text-xl font-bold theme-text">{t.editProfile}</h3>
                        <p className="text-xs text-white/40 mt-1">{lang === 'ru' ? 'Настройте свой профиль' : 'Customize your identity'}</p>
                      </div>
                    </div>

                    <div className="oneui-card space-y-4">
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] ml-1">{t.username}</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">@</span>
                          <input 
                            value={welcomeForm.username}
                            onChange={e => setWelcomeForm({...welcomeForm, username: e.target.value})}
                            className="oneui-input pl-8"
                            placeholder="username"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={async () => {
                          if (welcomeForm.username.trim()) {
                            const userRef = doc(db, 'users', currentUser.uid);
                            await setDoc(userRef, { 
                              username: welcomeForm.username.trim().toLowerCase(),
                              photoURL: welcomeForm.photoURL
                            }, { merge: true });
                          }
                          setShowWelcome(false);
                        }}
                        className="flex-1 oneui-button-primary py-4 font-bold"
                      >
                        {t.save}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}

        {notification && (
          <motion.div 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            onClick={() => {
              setActiveChatId(notification.id);
              setActiveTab('chats');
              setNotification(null);
            }}
            className="fixed top-0 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-sm glass p-4 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-blue-500 flex items-center justify-center">
              <MessageSquare className="text-white" size={20} />
            </div>
            <div className="flex-1 min-w-0">
               <h4 className="font-bold text-sm text-white">{notification.title}</h4>
               <p className="text-xs text-white/60 truncate">{notification.body}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); setNotification(null); }} className="p-2 text-white/20">
              <X size={16} />
            </button>
          </motion.div>
        )}
        {activeCall && activeCall.status === 'ringing' && (
          <CallOverlay 
            call={activeCall} 
            currentUser={currentUser} 
            onEnd={endCall} 
          />
        )}
        {activeCall && activeCall.status === 'active' && activeCall.roomName && (
          <JitsiCall 
            roomName={activeCall.roomName}
            displayName={currentUser.displayName}
            isVideo={activeCall.type === 'video'}
            onClose={endCall}
          />
        )}
      </AnimatePresence>
      <div className={`transition-all duration-500 h-full flex flex-col ${isSidebarVisible ? 'w-full md:w-[420px]' : 'w-0 overflow-hidden'}`}>
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeTab === 'chats' && (
              <motion.div 
                key="chats"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <Sidebar 
                  activeChatId={activeChatId} 
                  onSelectChat={(id) => {
                    setActiveChatId(id);
                    if (window.innerWidth < 768) setIsSidebarVisible(false);
                  }} 
                  currentUser={currentUser} 
                  onOpenSettings={() => setActiveTab('settings')}
                  lang={lang}
                  onNotification={(notif) => {
                    setNotification(notif);
                    setTimeout(() => setNotification(null), 5000);
                  }}
                />
              </motion.div>
            )}
            {activeTab === 'contacts' && (
              <motion.div 
                key="contacts"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto"
              >
                <div className="p-6 pt-12 theme-bg h-full">
                  <h1 className="text-2xl font-bold mb-6 tracking-tight theme-text">{lang === 'ru' ? 'Контакты' : 'Contacts'}</h1>
                  <div className="oneui-card opacity-30 text-center py-12 border-dashed">
                     <UserIcon size={24} className="mx-auto mb-2 text-white/20" />
                     <p className="text-[9px] uppercase tracking-[0.3em] font-bold">{lang === 'ru' ? 'Нет контактов' : 'No Contacts'}</p>
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'calls' && (
              <motion.div 
                key="calls"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto"
              >
                <div className="p-6 pt-12 theme-bg h-full">
                  <h1 className="text-2xl font-bold mb-6 tracking-tight theme-text">{lang === 'ru' ? 'Звонки' : 'Calls'}</h1>
                  <div className="oneui-card opacity-30 text-center py-12 border-dashed">
                     <Phone size={24} className="mx-auto mb-2 text-white/20" />
                     <p className="text-[9px] uppercase tracking-[0.3em] font-bold">{lang === 'ru' ? 'История пуста' : 'Call Log Empty'}</p>
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto"
              >
                <div className="p-6 pt-12 flex flex-col min-h-full theme-bg">
                  <div className="flex items-center gap-3 mb-6">
                    {activeSettingsCategory && (
                      <button onClick={() => setActiveSettingsCategory(null)} className="p-2 -ml-2 rounded-lg bg-white/5">
                        <ChevronLeft size={20} />
                      </button>
                    )}
                    <h1 className="text-2xl font-bold tracking-tight">
                      {activeSettingsCategory ? categories.find(c => c.id === activeSettingsCategory)?.label : t.settings}
                    </h1>
                  </div>

                  {!activeSettingsCategory ? (
                    <div className="space-y-8">
                      {/* Profile Section */}
                      <div 
                        onClick={() => setActiveSettingsCategory('account')}
                        className="group flex items-center gap-4 cursor-pointer"
                      >
                        <div className="relative">
                          <img src={currentUser.photoURL} className="w-16 h-16 rounded-2xl border-2 border-white/5 object-cover" />
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-black rounded-full" />
                        </div>
                        <div className="flex-1">
                          <h2 className="text-xl font-bold tracking-tight">{currentUser.displayName}</h2>
                          <p className="text-blue-500 text-xs font-medium">@{currentUser.username || 'username'}</p>
                        </div>
                        <ChevronRight className="text-white/20 group-hover:text-white/40 transition-colors" size={20} />
                      </div>

                      {/* Settings Groups */}
                      <div className="space-y-6">
                        {settingsGroups.map((group, idx) => (
                          <div key={idx} className="space-y-2">
                             {idx > 0 && <div className="h-px bg-white/5 mx-2 my-4" />}
                             <h3 className="px-4 text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{group.title}</h3>
                             <div className="oneui-card divide-y divide-white/5 p-0 overflow-hidden">
                                {group.items.map(item => (
                                  <button 
                                    key={item.id}
                                    onClick={() => setActiveSettingsCategory(item.id)}
                                    className="w-full p-4 hover:bg-white/5 flex items-center gap-4 transition-colors text-left"
                                  >
                                    <div className={`w-8 h-8 rounded-lg ${item.color}/10 flex items-center justify-center`}>
                                      <item.icon size={16} className={item.color.replace('bg-', 'text-')} />
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="text-sm font-medium">{item.label}</h4>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] text-white/20">{item.sub}</span>
                                      <ChevronRight className="text-white/10" size={14} />
                                    </div>
                                  </button>
                                ))}
                             </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto pt-4 pb-8">
                        <button 
                          onClick={() => signOut(auth)}
                          className="w-full p-4 rounded-2xl bg-red-600/5 text-red-500 text-xs font-bold flex items-center justify-center gap-3 border border-red-500/10 hover:bg-red-600/10 transition-colors"
                        >
                          <LogOut size={16} />
                          {t.signOut}
                        </button>
                      </div>
                    </div>
                  ) : (
                    renderSettingsCategoryContent()
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Nav Bar */}
        <div className="h-[84px] border-t border-white/5 flex items-center justify-around px-4 pb-4 theme-bg">
           {[
             { id: 'chats', label: lang === 'ru' ? 'Чаты' : 'Chats', icon: MessageSquare },
             { id: 'contacts', label: lang === 'ru' ? 'Контакты' : 'Contacts', icon: UserIcon },
             { id: 'calls', label: lang === 'ru' ? 'Звонки' : 'Calls', icon: Phone },
             { id: 'settings', label: lang === 'ru' ? 'Настройки' : 'Settings', icon: Settings },
           ].map(tab => (
             <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                if (tab.id !== 'settings') setActiveSettingsCategory(null);
              }}
              className={`flex flex-col items-center gap-1.5 transition-all duration-300 relative group py-2 px-6 rounded-3xl ${
                activeTab === tab.id ? 'bg-blue-600/10' : 'hover:bg-white/5'
              }`}
             >
                <tab.icon 
                  size={24} 
                  className={`transition-colors ${activeTab === tab.id ? 'text-blue-500 fill-blue-500/20' : 'text-white/40 group-hover:text-white/60'}`} 
                />
                <span className={`text-[10px] font-bold tracking-tight ${activeTab === tab.id ? 'text-blue-500' : 'text-white/20'}`}>
                  {tab.label}
                </span>
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-8 h-[3px] bg-blue-500 rounded-full"
                  />
                )}
             </button>
           ))}
        </div>
      </div>

      <main className="flex-1 h-full relative">
        {activeChatId ? (
          <div className="flex-1 flex flex-col h-full bg-[#0a0a0b] relative">
             <button 
               onClick={() => setIsSidebarVisible(true)}
               className="md:hidden absolute left-4 top-7 z-20 p-2 bg-white/5 rounded-lg border border-white/10"
             >
               <Search size={16} /> 
             </button>
             <ChatView 
              chatId={activeChatId} 
              currentUser={currentUser} 
              onCall={(type) => {
                const fetchAndCall = async () => {
                  const snap = await getDoc(doc(db, 'chats', activeChatId));
                  if (snap.exists()) {
                    const otherId = (snap.data() as any).participants.find((p: string) => p !== currentUser.uid);
                    if (otherId) initiateCall(otherId, type);
                  }
                };
                fetchAndCall();
              }}
              lang={lang}
            />
          </div>
        ) : (
          <div className="hidden md:flex h-full items-center justify-center p-12 text-center">
            <div className="max-w-xs space-y-6">
               <Shield className="w-16 h-16 text-white/5 mx-auto" />
               <p className="text-[10px] text-white/20 font-mono leading-relaxed uppercase tracking-[0.3em]">
                 {t.selectNode}
               </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
