import { Ingrid_Darling } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  
  return (
    <>
      <div className="flex justify-center flex-col items-center text-white h-[44vh] px-5 md:px-0 text-xs md:text-base gap-4 ">
        <div className="font-bold flex gap-2 md:text-5xl justify-center items-center text-2xl">
          Buy me a Chai! <span><img className="invertImg" src="/tea.gif" width={88} alt="" /></span>
        </div>
        <p className="text-center">A crowdfunding platform for creators. Get funded by your fans and followers .Start now !</p>
        <div>
          <Link href ={ "/login"} >
          
          <button type="button" className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">Start Here</button>
          </Link>
          <Link href ={ "/about"} >
          <button type="button" className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">Read More</button>
          </Link>
        </div>

      </div>
      <div className="bg-white h-1 opacity-5">

      </div>
      <div className="text-white container mx-auto pb-32 pt-14 px-10">
        <h2 className="text-3xl font-bold text-center mb-10">Your Fans buy you a Chai</h2>
        <div className="flex gap-5 justify-around">
          <div className="item space-y-3 flex flex-col items-center">
            <img className="bg-slate-400 rounded-full p-2" src="/man.gif" width={88} alt="" />
            <p className="font-bold text-center">Your Fans wants to help</p>
            <p className=" text-center">Your Fans are available for you to help you</p>
          </div>
          <div className="item space-y-3 flex flex-col items-center">
            <img className="bg-slate-400 rounded-full p-2" src="/coin.gif" width={88} alt="" />
            <p className="font-bold text-center">Your Fans wants to help</p>
            <p className=" text-center">Your Fans are available for you to help you</p>
          </div>
          <div className="item space-y-3 flex flex-col items-center">
            <img className="bg-slate-400 rounded-full p-2" src="/group.gif" width={88} alt="" />
            <p className="font-bold text-center">Your Fans wants to help</p>
            <p className=" text-center">Your Fans are available for you to help you</p>
          </div>
        </div>
      </div>
      <div className="bg-white h-1 opacity-5">

      </div>

      <div className="text-white container mx-auto pb-32 pt-14 flex flex-col items-center justify-center">
        <h2 className="text-3xl font-bold text-center mb-14 ">Learn more about us</h2>
        
        <iframe src="https://www.youtube.com/embed/Tb1CLQuJOsE?si=yeUGxydHN5b7vEYE" title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
        
      </div>
    </>
  );
}
