import mockAPI from "./mock.js";

const API_URL = "";
const isDev = false;


const fetchAPI = async (endpoint) => {
  try{
    if(isDev) return mockAPI;

    let req = await fetch(API_URL + endpoint);
    let res = await req.json();
    if(!res.success) return {success: false}
    
    return res.data;
  }catch(error){
    console.error(error);
  }
};


export default fetchAPI;