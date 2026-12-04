const API_URL = "";

const fetchAPI = async (endpoint) => {
  try{
    let req = await fetch(API_URL + endpoint);
    let res = await req.json();
    if(!res.success) return {success: false}
    
    return res.data;
  }catch(error){
    console.error(error);
  }
};


export default fetchAPI;