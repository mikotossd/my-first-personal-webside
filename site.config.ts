import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  // 站点语言
  lang: 'zh-CN',
  // 站点标题
  title: '御坂鱼坂,又称Kanade DA',
  // 站点副标题  
  subtitle: '(・ω・)✄斩断昔日旧枷锁 今日方知我是我',
  // 站点描述
  description: 'Hyperflip牛逼',
  // 作者
  author: {
    name: '御坂鱼坂',
    avatar: '/images/avatar.jpg',
    status: {
      emoji: '🐟',
      message: '沉腻在四百二十九次频率依赖'
    }
  },
  // 站点URL
  url: 'https://mikotossd.net/',
  // 社交链接
  social: [
    {
      name: 'Twitter / X',
      link: 'https://x.com/mikotossd0106',
      icon: 'i-ri-twitter-x-fill',
      color: '#000'
    },
    {
      name: 'Bilibili',
      link: 'https://space.bilibili.com/514128180',
      icon: 'i-ri-bilibili-fill',
      color: '#FF8EB3'
    },
    {
      name: 'Telegram',
      link: 'https://t.me/+85vc8uK_ebUyM2E1',
      icon: 'i-ri-telegram-fill',
      color: '#0088CC'
    },
    {
      name: 'QRZ (BA8BOM)',
      link: 'https://www.qrz.com/db/BA8BOM',
      icon: 'i-ri-broadcast-fill',
      color: '#00FFFF'
    }
  ],
  // 搜索配置
  search: {
    enable: true,
    type: 'fuse'
  },
  // 版权声明
  license: {
    enabled: true,
    language: 'zh-CN',
    type: 'CC BY-NC-SA 4.0'
  }
})
