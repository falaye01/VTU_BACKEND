import {hash, compare} from "bcryptjs";
import { createHmac } from 'crypto';


export const doHash = (value, saltValue)=>{
    const result = hash(value, saltValue)
    return result
}
export const isPasswordMatch = (value, previousValue)=>{
    const result = compare(value, previousValue)
    return result
}
export const hmacHash = (key, value)=>{
    const result = createHmac("sha256", key).update(value).digest("hex")
    return result
}
export const pinMatch = (value, previousValue)=>{
    const result = compare(value, previousValue)
    return result
}