"use client"; // KHẮC PHỤC LỖI NEXT.JS HOOKS

import React, { useState, useEffect, useCallback, useRef } from 'react';

// Dữ liệu cá nhân (có thể được fetch từ API hoặc context trong ứng dụng lớn hơn)
const personalData = {
  name: "Đỗ Huỳnh Gia Vĩ",
  dob: "11/09/2004",
  school: "Đại học Khoa học Tự nhiên",
  major: "Vật lý Tin học",
  hobbies: "Lập trình nhúng, IoT, tự động hóa và AI.",
};

// ====================================================================
// 1. COMPONENTS (Các thành phần UI)
// ====================================================================

/**
 * Component cho hiệu ứng Ripple (làm cho button)
 * @param {object} props
 */
const RippleButton = ({ children, onClick, dataTarget, className = '' }) => {
  const [ripples, setRipples] = useState([]);
  const buttonRef = useRef(null);

  const handleClick = (e) => {
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);

    const newRipple = {
      id: Date.now(),
      size,
      left: e.clientX - rect.left - size / 2,
      top: e.clientY - rect.top - size / 2,
    };

    setRipples(prev => [...prev, newRipple]);

    // Xóa ripple sau khi animation kết thúc
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id));
    }, 700);

    if (onClick) onClick(e);
  };

  return (
    <button
      ref={buttonRef}
      className={`relative overflow-hidden ${className}`}
      onClick={handleClick}
      data-target={dataTarget}
    >
      {children}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/40 transform scale-0"
          style={{
            width: `${ripple.size}px`,
            height: `${ripple.size}px`,
            left: `${ripple.left}px`,
            top: `${ripple.top}px`,
            animation: 'rippleEffect 0.7s linear',
          }}
        />
      ))}
    </button>
  );
};

// Gộp các global styles (body, keyframes, font)
const GlobalStyles = () => (
    <style jsx global>{`
        /* Import Font */
        @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap');
        
        * {
            font-family: 'Quicksand', sans-serif;
        }

        /* Body & Background Styles (từ MI.css gốc) */
        body {
            background: radial-gradient(circle at top left, #2b0037, #130019 60%);
            color: #f5e3ff;
            min-height: 100vh;
            overflow-x: hidden;
        }
        
        .glass-card {
            background: rgba(30, 0, 40, 0.55);
            backdrop-filter: blur(12px);
        }

        /* Keyframes */
        @keyframes rippleEffect {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        @keyframes moveBg {
            from { transform: translate(0, 0) scale(1); }
            to { transform: translate(-40px, 40px) scale(1.05); }
        }
        @keyframes softGlow {
            from { box-shadow: 0 0 20px rgba(255, 80, 160, 0.6); }
            to { box-shadow: 0 0 40px rgba(255, 150, 220, 0.9); }
        }
        
        /* Apply keyframe styles to classes */
        .bg-anim {
            background: radial-gradient(ellipse at center, rgba(255, 0, 120, 0.15), transparent 70%),
                        radial-gradient(circle at 80% 20%, rgba(255, 100, 255, 0.1), transparent 70%);
            animation: moveBg 12s ease-in-out infinite alternate;
            filter: blur(70px);
        }
        .profile-img {
            box-shadow: 0 0 25px rgba(255, 100, 200, 0.6);
            animation: softGlow 3s infinite alternate ease-in-out;
        }
    `}</style>
);

/**
 * Phần nội dung Profile cá nhân
 */
const ProfileSection = () => (
  <section id="info" className="p-5 glass-card">
    <h3 className="text-xl font-bold text-pink-300 mb-4 section-title">👤 Profile</h3>
    <div className="text-gray-200 text-base info-text">
      <p className="mb-2"><strong>Họ và tên:</strong> {personalData.name}</p>
      <p className="mb-2"><strong>Ngày sinh:</strong> {personalData.dob}</p>
      <p className="mb-2"><strong>Trường:</strong> {personalData.school}</p>
      <p className="mb-2"><strong>Ngành học:</strong> {personalData.major}</p>
      <p className="mb-2"><strong>Sở thích:</strong> {personalData.hobbies}</p>
    </div>
  </section>
);

/**
 * Phần Weather
 */
const WeatherSection = () => {
  const [city, setCity] = useState(''); // Vẫn giữ state để nhận input, nhưng nó sẽ bị bỏ qua
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // SỬ DỤNG API GỐC CỐ ĐỊNH NHƯ YÊU CẦU: HÀ NỘI (latitude=21.0285&longitude=105.8542)
  const handleSearch = useCallback(async () => {
    // Không cần kiểm tra city.trim() vì API là cố định
    const fixedCityName = "Hà Nội (Tọa độ cố định)";

    setLoading(true);
    setError('');
    setWeatherData(null);

    try {
        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current_weather=true`
        );
        
        if (!weatherRes.ok) {
            throw new Error(`Lỗi API thời tiết: ${weatherRes.status}`);
        }

        const weatherData = await weatherRes.json();
        
        if (weatherData.current_weather) {
            const { temperature, windspeed } = weatherData.current_weather;
            setWeatherData({
                city: fixedCityName,
                details: `<p>🌡️ Nhiệt độ hiện tại: <strong>${temperature}°C</strong></p><p>💨 Tốc độ gió: <strong>${windspeed} km/h</strong></p>`,
            });
        } else {
            setError(`❌ Không có dữ liệu thời tiết hiện tại.`);
        }

    } catch (err) {
        console.error("Lỗi tìm kiếm thời tiết:", err);
        setError("❌ Không thể lấy dữ liệu thời tiết. Vui lòng thử lại.");
    } finally {
        setLoading(false);
    }
  }, []);

  return (
    <section id="weather" className="p-5 glass-card">
      <h3 className="text-xl font-bold text-pink-300 mb-4 section-title">🌤️ Weather</h3>
      <div className="flex gap-3 mb-4 weather-controls">
        <input
          id="city-input"
          type="text"
          placeholder="Nhập tên thành phố (Bị bỏ qua)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="flex-1 p-2.5 rounded-lg border-none outline-none bg-white/10 text-white text-base focus:ring-2 focus:ring-pink-500 transition duration-300"
        />
        <RippleButton onClick={handleSearch} className="bg-gradient-to-br from-pink-400 to-fuchsia-600 text-gray-900 font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-pink-400/50 transition duration-300">
          {loading ? 'Đang tải...' : 'Xem thời tiết'}
        </RippleButton>
      </div>
      <div id="current-weather" className="p-4 rounded-lg bg-white/5 text-base weather-box min-h-[50px]">
        {error ? (
          <p className="text-purple-300 text-sm">{error}</p>
        ) : loading ? (
          <p className="text-purple-300 animate-pulse">Đang tải dữ liệu...</p>
        ) : weatherData ? (
          <div className="text-white">
             <p className="mb-1 text-sm text-purple-300">📍 Thành phố: <strong>{weatherData.city}</strong></p>
             <div dangerouslySetInnerHTML={{ __html: weatherData.details }} />
          </div>
        ) : (
          <div className="text-purple-400 text-sm muted">Nhấn "Xem thời tiết" để tải dữ liệu Hà Nội.</div>
        )}
      </div>
    </section>
  );
};

/**
 * Phần Currency Converter
 */
const CurrencySection = () => {
  const [usd, setUsd] = useState('');
  const [rate, setRate] = useState(null);
  const [vndResult, setVndResult] = useState('');
  const [error, setError] = useState('');
  const [isGlow, setIsGlow] = useState(false);

  const formatNumber = (num) => num.toLocaleString('vi-VN');

  const handleConvert = useCallback(async () => {
    const usdValue = parseFloat(usd);

    if (isNaN(usdValue) || usdValue <= 0) {
      setError("⚠️ Vui lòng nhập số tiền hợp lệ.");
      setRate(null);
      setVndResult('');
      return;
    }

    setError('');
    try {
      // 🌍 SỬ DỤNG API GỐC CỐ ĐỊNH NHƯ YÊU CẦU: https://api.exchangerate.host/latest?base=USD&symbols=VND
      const res = await fetch("https://api.exchangerate.host/latest?base=USD&symbols=VND");
      
      if (!res.ok) {
        throw new Error(`API response error: ${res.status}`);
      }
      
      const data = await res.json();
      
      // Kiểm tra an toàn (FIX lỗi TypeError trước đó)
      const currentRate = data?.rates?.VND;

      if (!currentRate || typeof currentRate !== 'number') {
         throw new Error("Tỷ giá VND không hợp lệ từ API.");
      }

      const vndValue = usdValue * currentRate;

      setRate(currentRate);
      setVndResult(`💰 ${usdValue.toLocaleString('en-US')} USD = <strong>${formatNumber(vndValue)}</strong> VND`);

      // Hiệu ứng sáng
      setIsGlow(true);
      setTimeout(() => setIsGlow(false), 800);

    } catch (error) {
      console.error("Lỗi quy đổi tiền tệ:", error);
      setError("❌ Không thể lấy dữ liệu tỷ giá. Vui lòng thử lại.");
      setRate(null);
      setVndResult('');
    }
  }, [usd]);

  return (
    <section id="currency" className="p-5 glass-card">
      <h3 className="text-xl font-bold text-pink-300 mb-4 section-title">💵 Currency</h3>
      <div className="flex flex-col gap-3 exchange-grid">
        <input
          id="usd-input"
          type="number"
          placeholder="Nhập số tiền (USD)"
          min="0"
          value={usd}
          onChange={(e) => setUsd(e.target.value)}
          className="p-2.5 rounded-lg border-none outline-none bg-white/10 text-white text-lg focus:ring-2 focus:ring-pink-500 transition duration-300"
        />
        <RippleButton onClick={handleConvert} className="self-end bg-gradient-to-br from-pink-400 to-fuchsia-600 text-gray-900 font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-pink-400/50 transition duration-300">
          Quy đổi
        </RippleButton>

        {rate && (
          <div id="exchange-rate" className="text-left text-base text-purple-300 mt-2">
            💹 Tỷ giá hiện tại: 1 USD = {formatNumber(rate)} VND
          </div>
        )}
        
        {error && (
            <div className="text-left text-red-400 text-sm mt-2">{error}</div>
        )}

        <div 
          id="converted-result" 
          className={`text-left text-lg font-semibold mt-1 big ${isGlow ? 'glow-effect' : 'text-pink-200'}`}
          style={{ 
            transition: 'all 0.3s ease',
            textShadow: isGlow ? '0 0 25px rgba(255, 105, 180, 0.8)' : 'none',
          }}
          dangerouslySetInnerHTML={{ __html: vndResult || '' }}
        >
        </div>
      </div>
    </section>
  );
};


// ====================================================================
// 2. MAIN APP COMPONENT
// ====================================================================

/**
 * Component chính cho trang web cá nhân Next.js (App Router sử dụng tên Page)
 */
export default function Page() { 
  const [activeSection, setActiveSection] = useState('info'); // Mặc định hiển thị Profile

  const renderSection = () => {
    switch (activeSection) {
      case 'info':
        return <ProfileSection />;
      case 'weather':
        return <WeatherSection />;
      case 'currency':
        return <CurrencySection />;
      default:
        return null;
    }
  };

  // Class chung cho các card (thay thế .glass và .card-elevated)
  const glassCardClass = "glass bg-fuchsia-900/55 backdrop-blur-md rounded-2xl shadow-xl shadow-fuchsia-700/15 p-5 md:p-8 transition-all duration-500 ease-in-out";

  return (
    <>
      <GlobalStyles /> {/* Đã gọi component GlobalStyles chứa CSS global */}
      {/* Nền động */}
      <div className="bg-anim fixed inset-0 z-0"></div>

      <div className="relative min-h-screen pt-10 pb-20">
        <main className="container max-w-3xl mx-auto px-4">
          
          {/* Card Profile & Buttons */}
          <section className={`${glassCardClass} profile-card mb-8`}>
            <div className="flex justify-center items-center relative">
                {/* Đường dẫn ảnh đã được đặt là /vi.jpg */}
              <img 
                id="profile-img" 
                className="profile-img w-28 h-28 md:w-32 md:h-32 rounded-full object-cover border-4 border-pink-400/60 shadow-2xl" 
                src="/vi.jpg" 
                alt="Ảnh đại diện"
              />
            </div>

            <div className="flex justify-center flex-wrap gap-4 mt-6 actions">
              <RippleButton
                dataTarget="info"
                onClick={() => setActiveSection('info')}
                className={`text-gray-900 font-semibold py-3 px-5 rounded-xl text-base hover:shadow-lg transition-all duration-300 ${activeSection === 'info' ? 'bg-gradient-to-r from-pink-400 to-fuchsia-500' : 'bg-fuchsia-300/80 hover:bg-fuchsia-400/90'}`}
              >
                👤 Profile
              </RippleButton>
              <RippleButton
                dataTarget="weather"
                onClick={() => setActiveSection('weather')}
                className={`text-gray-900 font-semibold py-3 px-5 rounded-xl text-base hover:shadow-lg transition-all duration-300 ${activeSection === 'weather' ? 'bg-gradient-to-r from-pink-400 to-fuchsia-500' : 'bg-fuchsia-300/80 hover:bg-fuchsia-400/90'}`}
              >
                🌤️ Weather
              </RippleButton>
              <RippleButton
                dataTarget="currency"
                onClick={() => setActiveSection('currency')}
                className={`text-gray-900 font-semibold py-3 px-5 rounded-xl text-base hover:shadow-lg transition-all duration-300 ${activeSection === 'currency' ? 'bg-gradient-to-r from-pink-400 to-fuchsia-500' : 'bg-fuchsia-300/80 hover:bg-fuchsia-400/90'}`}
              >
                💵 Currency
              </RippleButton>
            </div>
          </section>

          {/* Khối chứa Nội dung */}
          <div className="content-wrapper flex flex-col items-center">
            {/* Đây là nơi nội dung của section đang hoạt động được hiển thị */}
            <div className={`w-full ${glassCardClass} transition-opacity duration-500 ${activeSection ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {renderSection()}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}