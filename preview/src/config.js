const KEY='sonoplastia-google-config-v1';
export function loadConfig(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}}
export function saveConfig(value){localStorage.setItem(KEY,JSON.stringify(value))}
export function clearConfig(){localStorage.removeItem(KEY)}
