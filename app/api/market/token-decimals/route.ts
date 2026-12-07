import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const mint=request.nextUrl.searchParams.get("mint")||"";
  if(!/^[1-9A-HJ-NP-Za-km-z]{32,48}$/.test(mint)) return NextResponse.json({error:"Invalid Solana mint address."},{status:400});
  try{
    const response=await fetch("https://api.mainnet-beta.solana.com",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"getTokenSupply",params:[mint]}),cache:"no-store",signal:AbortSignal.timeout(10000)});
    const data=await response.json();
    const decimals=data?.result?.value?.decimals;
    if(!response.ok||!Number.isInteger(decimals)) return NextResponse.json({error:"Token decimals could not be verified on Solana."},{status:404});
    return NextResponse.json({decimals},{headers:{"Cache-Control":"public, max-age=300"}});
  }catch{return NextResponse.json({error:"Solana RPC is temporarily unavailable."},{status:502});}
}
