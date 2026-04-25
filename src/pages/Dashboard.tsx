import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

type PageState =
  | { status: 'loading' }
  | { status: 'success'; model: DashboardModel }
  | { status: 'empty' }
  | { status: 'error'; message: string };

export default function Dashboard() {
  const navigate = useNavigate();
  const mounted = useRef(false);
  const [pageState, setPageState] = useState<PageState>({ status: 'loading' });

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;

    const controller = new AbortController();
    const { signal } = controller;

    DashboardService.getSummary(signal)
      .then((model: DashboardModel) => {
        if (signal.aborted) return;
        if (!model.cards || model.cards.length === 0) {
          setPageState({ status: 'empty' });
        } else {
          setPageState({ status: 'success', model });
        }
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        if (err instanceof UOITimeoutError) {
          setPageState({ status: 'error', message: 'The request timed out. Please try again later.' });
        } else if (err instanceof UOIUnavailableError) {
          setPageState({ status: 'error', message: 'The service is currently unavailable. Please try again later.' });
        } else if (err instanceof UOIUpstreamError) {
          setPageState({ status: 'error', message: 'An upstream error occurred. Please try again later.' });
        } else {
          setPageState({ status: 'error', message: 'An unexpected error occurred. Please try again later.' });
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const handleSingpass = () => {
    navigate('/singpass');
  };

  const handleNRIC = () => {
    navigate('/login');
  };

  const handleCreateAccount = () => {
    navigate('/create-account');
  };

  const CARD_LABELS: Record<string, string> = {
    TR01: 'Travel',
    HM01: 'Home',
    MO01: 'Motor',
    PA01: 'Personal Accident',
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col md:flex-row font-[Noto_Sans]"
      style={{
        background: 'linear-gradient(to bottom, rgba(0,94,184,0.07) 0%, rgba(92,85,235,0.07) 73%), #ffffff',
      }}
    >
      {/* Left panel */}
      <div
        className="flex-1 flex flex-col items-center justify-center p-[24px] md:p-[48px] min-h-screen md:min-h-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,94,184,0.07) 0%, rgba(92,85,235,0.07) 73%), #ffffff',
        }}
      >
        {/* Login Card */}
        <div
          className="w-full max-w-[420px] flex flex-col items-center gap-[32px] p-[32px] rounded-[24px]"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.56) 0%, rgba(255,255,255,0.08) 100%), rgba(255,255,255,0.70)',
            boxShadow: '0px 1px 4px 0px rgba(0,0,0,0.05)',
          }}
        >
          {/* Logo + heading + subtitle */}
          <div className="flex flex-col items-center gap-[12px] w-full">
            <img
              src="https://s3-alpha-sig.figma.com/img/26ec/3ab4/0588c7482da725dcdeb68b2897f9bde2?Expires=1777852800&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=ShoM0pDLFtIglvPWeRLcrNHkP-8DajZ~UfTydATZnIyvxRx0Q8vNaKu-xBitsol0veqqwq1r4p1azXwhatXwj7sKArxvuNthVWmFirx22koohe8997mFNM6GF2P9FJZQ6hnguVRCcCTWizRFgiWWnqabTviIJl1EuaMxA65dwinn4u47OVQuKOW4HPfBJ49i-x-lqHrsAbGLy9XfBAQqpYzMCSsmnWFH-jgrpSRysU3HqoilRLqyQb6LtiIX7mix4qKeTiJI50ywXWQYf5zHXGyqc7Ry5JQaJUdS88v~1e1Kd-i6t7RipipnfhyJG71UbhW-m-9vh~8Pv9t2nKWPxg__"
              alt="UOI Logo"
              className="w-[100px] h-[50px] object-contain"
            />
            <p className="text-[28px] md:text-[32px] font-bold leading-[1.2] text-center text-[#212121]">
              Welcome to UOI Customer Portal
            </p>
            <p className="text-[14px] md:text-[16px] leading-[21px] md:leading-[24px] text-center text-[#212121]">
              Manage all your policies in one portal.
            </p>
          </div>

          {/* Dashboard data state machine */}
          {pageState.status === 'loading' && (
            <div className="w-full flex flex-col gap-[12px]">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-full h-[48px] rounded-[8px] bg-[#e0e0e0] animate-pulse"
                />
              ))}
            </div>
          )}

          {pageState.status === 'error' && (
            <div className="w-full rounded-[8px] bg-[#fff3f3] border border-[#d32f2f] px-[16px] py-[12px]">
              <p className="text-[14px] text-[#d32f2f] text-center">{pageState.message}</p>
            </div>
          )}

          {pageState.status === 'empty' && (
            <div className="w-full rounded-[8px] bg-[#f5f5f5] px-[16px] py-[12px]">
              <p className="text-[14px] text-[#6e6e6e] text-center">No summary data available.</p>
            </div>
          )}

          {pageState.status === 'success' && (
            <div className="w-full flex flex-col gap-[12px]">
              {pageState.model.cards.map((card: DashboardCard) => (
                <div
                  key={card.code}
                  className="w-full flex flex-row items-center justify-between px-[16px] py-[12px] rounded-[8px] bg-white border border-[#e0e0e0]"
                  style={{ boxShadow: '0px 1px 4px 0px rgba(0,0,0,0.05)' }}
                >
                  <span className="text-[14px] font-medium text-[#212121]">
                    {CARD_LABELS[card.code] ?? card.code}
                  </span>
                  <span className="text-[14px] text-[#005eb8] font-semibold">
                    {card.count ?? 0} {(card.count ?? 0) === 1 ? 'policy' : 'policies'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Buttons section — always visible */}
          <div className="flex flex-col items-center gap-[24px] w-full">
            {/* Singpass button image */}
            <img
              src="https://s3-alpha-sig.figma.com/img/5066/4d16/b727ff45ca18ad961c6d3df8c1fcd1b3?Expires=1777852800&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=FjqHumJtGyZGxD-rXOUogsw~Ee7zhArPCvFgWkRj7iPylXJtIpjUblIJEcXpIrx3-yZ~InFFfJXFj0J1AEfu8FUHqPgv3QHUJhGRbc~MoPLAH7I515FGP5c6H8orlkc2IDeON6kPGJqe3TJVYUcROI7GtBfB8J~5Z~8tkHnUdAvEkGlzd7-~MJDpCW7zcbZRCGHmDVLJudLB3woye9m0NF-qCKMKLH9VIdBRLKM5vR0GqLNMkdX1fXHty5PnjsXFHGW9SgcrSZ1J~Dg2AJgwYQDlSgLAk6sqoBcqGmqBI0YnL9W4YxIT5quGUQdrmvhDg0sBJxAL7CMrx4OXyh9e0g__"
              alt="Log in with Singpass"
              className="w-[200px] h-[42px] object-contain cursor-pointer"
              onClick={handleSingpass}
            />

            {/* Or divider */}
            <div className="flex flex-row items-center justify-center gap-[16px] w-full">
              <div className="flex-1 h-px bg-[#212121]/20" />
              <span className="text-[14px] md:text-[16px] leading-[21px] md:leading-[24px] text-center text-[#212121]">
                or
              </span>
              <div className="flex-1 h-px bg-[#212121]/20" />
            </div>

            {/* NRIC/FIN button */}
            <button
              onClick={handleNRIC}
              className="flex flex-row items-center justify-center gap-[10px] px-[40px] py-[12px] md:px-[16px] md:py-[12px] w-[200px] h-auto md:h-[42px] rounded-[8px] bg-[#ffffff] border border-[#005eb8] cursor-pointer hover:bg-[#005eb8]/5 transition-colors"
              style={{ boxShadow: '0px 1px 4px 0px rgba(0,0,0,0.05)' }}
            >
              <span className="text-[16px] font-medium leading-[24px] text-[#005eb8]">
                Log in with NRIC/FIN
              </span>
            </button>
          </div>
        </div>

        {/* Footer links */}
        <div className="flex flex-col gap-[12px] w-full max-w-[420px] mt-[24px]">
          <p className="text-[14px] leading-[21px] text-center text-[#6e6e6e]">
            Don&apos;t have an account?{' '}
            <span
              className="text-[#005eb8] underline cursor-pointer"
              onClick={handleCreateAccount}
            >
              Create an account
            </span>
          </p>
          <p className="text-[14px] leading-[21px] text-center text-[#6e6e6e]">
            If you&apos;re experiencing login issues, please contact us at{' '}
            <a
              href="mailto:help@uoi.com.sg"
              className="text-[#005eb8] underline"
            >
              help@uoi.com.sg
            </a>
            .
          </p>
        </div>
      </div>

      {/* Right panel — hidden on mobile, lifestyle photo on desktop */}
      <div className="hidden md:block md:flex-1 relative">
        <img
          src="https://s3-alpha-sig.figma.com/img/aab6/0921/4d0afc4bf990cf584c0c3c3e94ab342d?Expires=1777852800&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=evV6xk8x8mXwhl5DIkzHg2YvXWJLdjUEE4QzPiw6skwI8IIpjBvimdVwPWI3lvrYlZLeVrGLuFRhJSyQ4GLkoIysQRqfpOJ8dmtuYTF0s9CS2fmpshgKg~eT~~cvuqARWBTTgJbpm4EKFFQe~kRYW2YGiRqEXepHLEst6q0xBDgHIiQabxEZE9VchjDafhutP34bXOqxyem451w8M82FG1pcJ~uI8MojTj-DkPpVSG9U6c-dXDkuPq2ZLzeGBzySFlIhRmWkDUzHDYlXHEUa6ro4WFSx71OMT6F2uglnWSRUKZQXRbtGsylqIereApngRcCLus72riI1Hx4ANuxYcA__"
          alt="Travel lifestyle"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
