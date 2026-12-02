import mockAPI from "./mock.js";

const API_URL = "";
const isDev = true;


const fetchAPI = async (endpoint) => {
  try{
    if(isDev) return mockAPI;

    let req = await fetch(API_URL + endpoint);
    let res = await req.json();
    return res;
  }catch(error){
    console.error(error);
  }
};


export default fetchAPI;