import { Request, Response } from "express";

const getIndex = (req: Request, res: Response) => {
  try{
    
  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

const getStats = (req: Request, res: Response) => {
  try{

  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

const getStatus = (req: Request, res: Response) => {
  try{

  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

export default {getIndex, getStats, getStatus}