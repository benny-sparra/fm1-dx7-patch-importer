import { addBritishEnglish } from './add-british-english'
import dx747 from './locales/en-GB-dx747'

// The DX747 part status imports this, so its British English arrives with its chunk rather than
// with the page.
addBritishEnglish(dx747)
