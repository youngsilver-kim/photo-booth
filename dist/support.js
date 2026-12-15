// Public, reusable checkout URLs only. Never put credentials or account numbers here.
const links = {
  github: '',
  paypal: '',
  shinhan: ''
}

const allowed = {
  github: ['github.com'],
  paypal: ['paypal.com'],
  shinhan: ['shinhan.com', 'shinhancard.com']
}

export function paymentOptions(){
  const options = []
  for(const [provider, value] of Object.entries(links)){
    if(!value)continue
    try{
      const url = new URL(value)
      if(url.protocol !== 'https:' || url.username || url.password || url.port)continue
      if(!allowed[provider].some(domain=>url.hostname===domain || url.hostname.endsWith('.'+domain)))continue
      if(provider==='github' && (url.hostname!=='github.com' || !/^\/sponsors\/[a-zA-Z0-9-]+\/?$/.test(url.pathname)))continue
      if(url.pathname==='/' && !url.search)continue
      options.push({provider, href:url.href})
    }catch{
      // One invalid link should never prevent saving a photo.
    }
  }
  return options
}
