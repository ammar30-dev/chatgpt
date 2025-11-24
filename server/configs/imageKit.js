// import { ImageKit } from '@imagekit/nodejs';

// const imagekit = new ImageKit({
//     publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
//     privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
//     urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
// });

// export default imagekit;



import ImageKit from 'imagekit';

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY?.replace(/['"]+/g, ''),
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY?.replace(/['"]+/g, ''),
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT?.replace(/['"]+/g, ''),
});

export default imagekit;
