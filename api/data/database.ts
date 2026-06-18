import type {
  User,
  Resource,
  Booking,
  Visitor,
  CommunityPost,
  ResourceType,
  BookingType,
} from '../../../shared/types';

let users: User[] = [
  {
    id: 1,
    name: '张运营',
    email: 'admin@cowork.com',
    role: 'admin',
    company: '共享空间运营公司',
    freeMeetingCredits: 0,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    name: '李明',
    email: 'liming@tech.com',
    role: 'resident',
    company: '科技创新有限公司',
    freeMeetingCredits: 10,
    createdAt: '2024-02-15T10:00:00Z',
  },
  {
    id: 3,
    name: '王芳',
    email: 'wangfang@startup.io',
    role: 'resident',
    company: '创业孵化工作室',
    freeMeetingCredits: 8,
    createdAt: '2024-03-01T14:00:00Z',
  },
  {
    id: 4,
    name: '陈杰',
    email: 'chenjie@email.com',
    role: 'guest',
    freeMeetingCredits: 0,
    createdAt: '2024-05-10T09:00:00Z',
  },
];

const passwords: Record<number, string> = {
  1: 'admin123',
  2: 'password',
  3: 'password',
  4: 'password',
};

const resources: Resource[] = [
  {
    id: 1,
    name: '开放式工位 A01',
    type: 'desk',
    description: '位于靠窗区域的开放式工位，采光良好，配备人体工学椅和储物柜。',
    dailyPrice: 80,
    monthlyPrice: 1800,
    minBookingHours: 4,
    amenities: ['高速WiFi', '储物柜', '人体工学椅', '插座', '台灯'],
    images: [
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800',
    ],
    status: 'available',
    location: 'A区 · 2楼',
    floor: 2,
  },
  {
    id: 2,
    name: '开放式工位 A02',
    type: 'desk',
    description: '安静区域的开放式工位，适合专注工作。',
    dailyPrice: 80,
    monthlyPrice: 1800,
    minBookingHours: 4,
    amenities: ['高速WiFi', '储物柜', '人体工学椅', '插座'],
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    ],
    status: 'available',
    location: 'A区 · 2楼',
    floor: 2,
  },
  {
    id: 3,
    name: '开放式工位 B05',
    type: 'desk',
    description: '位于咖啡厅旁的工位，休息便利。',
    dailyPrice: 75,
    monthlyPrice: 1600,
    minBookingHours: 4,
    amenities: ['高速WiFi', '储物柜', '人体工学椅'],
    images: [
      'https://images.unsplash.com/photo-1497215842964-222b430dc094?w=800',
    ],
    status: 'occupied',
    location: 'B区 · 1楼',
    floor: 1,
  },
  {
    id: 4,
    name: '独立办公室 301',
    type: 'office',
    description: '可容纳6人的独立办公室，带玻璃隔断，私密性好。',
    capacity: 6,
    dailyPrice: 800,
    monthlyPrice: 15000,
    minBookingHours: 8,
    amenities: ['高速WiFi', '会议桌', '白板', '空调独立控制', '储物柜'],
    images: [
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800',
    ],
    status: 'available',
    location: 'C区 · 3楼',
    floor: 3,
    area: 30,
  },
  {
    id: 5,
    name: '独立办公室 302',
    type: 'office',
    description: '可容纳10人的大型独立办公室，适合团队办公。',
    capacity: 10,
    dailyPrice: 1200,
    monthlyPrice: 22000,
    minBookingHours: 8,
    amenities: ['高速WiFi', '会议桌', '投影仪', '白板', '空调独立控制'],
    images: [
      'https://images.unsplash.com/photo-1604328698692-f76ea9498e76?w=800',
    ],
    status: 'available',
    location: 'C区 · 3楼',
    floor: 3,
    area: 45,
  },
  {
    id: 6,
    name: '小型会议室 蔷薇厅',
    type: 'meeting_room',
    description: '可容纳4人的小型会议室，适合小组讨论和面试。',
    capacity: 4,
    dailyPrice: 200,
    monthlyPrice: 0,
    minBookingHours: 1,
    amenities: ['高速WiFi', '会议桌', '电视屏幕', '白板', '视频会议设备'],
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    ],
    status: 'available',
    location: '会议区 · 2楼',
    floor: 2,
  },
  {
    id: 7,
    name: '中型会议室 银杏厅',
    type: 'meeting_room',
    description: '可容纳10人的中型会议室，配备专业会议设备。',
    capacity: 10,
    dailyPrice: 400,
    monthlyPrice: 0,
    minBookingHours: 1,
    amenities: ['高速WiFi', '会议桌', '投影仪', '白板', '视频会议设备', '茶水服务'],
    images: [
      'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800',
    ],
    status: 'available',
    location: '会议区 · 2楼',
    floor: 2,
  },
  {
    id: 8,
    name: '大型会议室 松柏厅',
    type: 'meeting_room',
    description: '可容纳20人的大型会议室，适合培训和大型会议。',
    capacity: 20,
    dailyPrice: 800,
    monthlyPrice: 0,
    minBookingHours: 2,
    amenities: ['高速WiFi', '会议桌', '投影仪', '音响系统', '视频会议设备', '茶水服务'],
    images: [
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=800',
    ],
    status: 'maintenance',
    location: '会议区 · 1楼',
    floor: 1,
  },
];

let bookings: Booking[] = [
  {
    id: 1,
    resourceId: 3,
    resourceName: '开放式工位 B05',
    resourceType: 'desk',
    userId: 2,
    userName: '李明',
    startDate: '2024-06-01T09:00:00Z',
    endDate: '2024-06-30T18:00:00Z',
    durationHours: 168,
    type: 'monthly',
    totalAmount: 1600,
    status: 'confirmed',
    paymentStatus: 'monthly_settlement',
    freeMeetingCreditsUsed: 0,
    createdAt: '2024-05-25T10:00:00Z',
  },
  {
    id: 2,
    resourceId: 6,
    resourceName: '小型会议室 蔷薇厅',
    resourceType: 'meeting_room',
    userId: 2,
    userName: '李明',
    startDate: '2024-06-18T10:00:00Z',
    endDate: '2024-06-18T12:00:00Z',
    durationHours: 2,
    type: 'daily',
    totalAmount: 100,
    status: 'confirmed',
    paymentStatus: 'paid',
    freeMeetingCreditsUsed: 2,
    createdAt: '2024-06-15T14:00:00Z',
  },
  {
    id: 3,
    resourceId: 1,
    resourceName: '开放式工位 A01',
    resourceType: 'desk',
    userId: 4,
    userName: '陈杰',
    startDate: '2024-06-18T09:00:00Z',
    endDate: '2024-06-18T18:00:00Z',
    durationHours: 9,
    type: 'daily',
    totalAmount: 80,
    status: 'confirmed',
    paymentStatus: 'paid',
    freeMeetingCreditsUsed: 0,
    createdAt: '2024-06-17T20:00:00Z',
  },
  {
    id: 4,
    resourceId: 7,
    resourceName: '中型会议室 银杏厅',
    resourceType: 'meeting_room',
    userId: 3,
    userName: '王芳',
    startDate: '2024-06-20T14:00:00Z',
    endDate: '2024-06-20T17:00:00Z',
    durationHours: 3,
    type: 'daily',
    totalAmount: 150,
    status: 'pending',
    paymentStatus: 'unpaid',
    freeMeetingCreditsUsed: 3,
    createdAt: '2024-06-16T09:00:00Z',
  },
];

let visitors: Visitor[] = [
  {
    id: 1,
    name: '赵小刚',
    phone: '138****1234',
    company: '合作公司',
    hostId: 2,
    hostName: '李明',
    purpose: '商务洽谈',
    checkInTime: '2024-06-18T10:30:00Z',
    status: 'checked_in',
  },
  {
    id: 2,
    name: '孙小美',
    phone: '139****5678',
    company: '求职者',
    hostId: 3,
    hostName: '王芳',
    purpose: '面试',
    checkInTime: '2024-06-18T14:00:00Z',
    status: 'waiting',
  },
];

let communityPosts: CommunityPost[] = [
  {
    id: 1,
    userId: 2,
    userName: '李明',
    userCompany: '科技创新有限公司',
    type: 'job',
    title: '招聘高级前端工程师',
    content: '我们团队正在招聘一名高级前端工程师，要求3年以上React开发经验，熟悉TypeScript。薪资待遇优厚，弹性工作制，团队氛围好。欢迎有兴趣的小伙伴私信联系！',
    tags: ['招聘', '前端', 'React'],
    contactInfo: '微信：liming_tech',
    createdAt: '2024-06-15T10:00:00Z',
    likes: 12,
  },
  {
    id: 2,
    userId: 3,
    userName: '王芳',
    userCompany: '创业孵化工作室',
    type: 'cooperation',
    title: '寻找UI设计合作伙伴',
    content: '我们有多个SaaS产品项目，需要长期合作的UI/UX设计师。可以按项目结算，也可以股权合作。希望找到有经验、有想法的设计伙伴一起成长。',
    tags: ['合作', '设计', '创业'],
    contactInfo: '邮箱：wangfang@startup.io',
    createdAt: '2024-06-10T14:30:00Z',
    likes: 8,
  },
  {
    id: 3,
    userId: 2,
    userName: '李明',
    userCompany: '科技创新有限公司',
    type: 'cooperation',
    title: '云服务器团购优惠',
    content: '我们公司正在谈阿里云服务器的团购，目前已经有5家公司参与，达到10家可以再打8折。有需要的企业欢迎加入，一起省钱！',
    tags: ['团购', '云服务', '企业服务'],
    contactInfo: '群聊：云服务团购群',
    createdAt: '2024-06-12T09:00:00Z',
    likes: 25,
  },
];

let nextUserId = 5;
let nextBookingId = 5;
let nextVisitorId = 3;
let nextPostId = 4;
let nextResourceId = 9;

export const db = {
  users: {
    findAll: (): User[] => [...users],
    findById: (id: number): User | undefined => users.find((u) => u.id === id),
    findByEmail: (email: string): User | undefined =>
      users.find((u) => u.email === email),
    getPassword: (id: number): string | undefined => passwords[id],
    create: (data: Omit<User, 'id' | 'createdAt'> & { password: string }): User => {
      const id = nextUserId++;
      const user: User = {
        ...data,
        id,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
      passwords[id] = data.password;
      return user;
    },
    update: (id: number, data: Partial<User>): User | undefined => {
      const idx = users.findIndex((u) => u.id === id);
      if (idx === -1) return undefined;
      users[idx] = { ...users[idx], ...data };
      return users[idx];
    },
    findResidents: (): User[] => users.filter((u) => u.role === 'resident'),
  },

  resources: {
    findAll: (filters?: { type?: ResourceType; status?: string }): Resource[] => {
      let result = [...resources];
      if (filters?.type) {
        result = result.filter((r) => r.type === filters.type);
      }
      if (filters?.status) {
        result = result.filter((r) => r.status === filters.status);
      }
      return result;
    },
    findById: (id: number): Resource | undefined => resources.find((r) => r.id === id),
    create: (data: Omit<Resource, 'id'>): Resource => {
      const id = nextResourceId++;
      const resource = { ...data, id };
      resources.push(resource);
      return resource;
    },
    update: (id: number, data: Partial<Resource>): Resource | undefined => {
      const idx = resources.findIndex((r) => r.id === id);
      if (idx === -1) return undefined;
      resources[idx] = { ...resources[idx], ...data };
      return resources[idx];
    },
    delete: (id: number): boolean => {
      const idx = resources.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      resources.splice(idx, 1);
      return true;
    },
  },

  bookings: {
    findAll: (filters?: { userId?: number; resourceId?: number; status?: string }): Booking[] => {
      let result = [...bookings];
      if (filters?.userId) {
        result = result.filter((b) => b.userId === filters.userId);
      }
      if (filters?.resourceId) {
        result = result.filter((b) => b.resourceId === filters.resourceId);
      }
      if (filters?.status) {
        result = result.filter((b) => b.status === filters.status);
      }
      return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    findById: (id: number): Booking | undefined => bookings.find((b) => b.id === id),
    create: (data: Omit<Booking, 'id' | 'createdAt'>): Booking => {
      const id = nextBookingId++;
      const booking = {
        ...data,
        id,
        createdAt: new Date().toISOString(),
      };
      bookings.push(booking);
      return booking;
    },
    update: (id: number, data: Partial<Booking>): Booking | undefined => {
      const idx = bookings.findIndex((b) => b.id === id);
      if (idx === -1) return undefined;
      bookings[idx] = { ...bookings[idx], ...data };
      return bookings[idx];
    },
  },

  visitors: {
    findAll: (): Visitor[] =>
      [...visitors].sort(
        (a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime()
      ),
    findById: (id: number): Visitor | undefined => visitors.find((v) => v.id === id),
    create: (data: Omit<Visitor, 'id'>): Visitor => {
      const id = nextVisitorId++;
      const visitor = { ...data, id };
      visitors.push(visitor);
      return visitor;
    },
    update: (id: number, data: Partial<Visitor>): Visitor | undefined => {
      const idx = visitors.findIndex((v) => v.id === id);
      if (idx === -1) return undefined;
      visitors[idx] = { ...visitors[idx], ...data };
      return visitors[idx];
    },
  },

  communityPosts: {
    findAll: (filters?: { type?: string }): CommunityPost[] => {
      let result = [...communityPosts];
      if (filters?.type) {
        result = result.filter((p) => p.type === filters.type);
      }
      return result.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    findById: (id: number): CommunityPost | undefined =>
      communityPosts.find((p) => p.id === id),
    create: (data: Omit<CommunityPost, 'id' | 'likes' | 'createdAt'>): CommunityPost => {
      const id = nextPostId++;
      const post = {
        ...data,
        id,
        likes: 0,
        createdAt: new Date().toISOString(),
      };
      communityPosts.push(post);
      return post;
    },
    like: (id: number): CommunityPost | undefined => {
      const post = communityPosts.find((p) => p.id === id);
      if (!post) return undefined;
      post.likes += 1;
      return post;
    },
  },
};
