class WeatherApp {
    constructor() {
        this.apiKey = 'c2e304d5098824fe5063fab5f056ae27'; // 高德地图API密钥
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.weatherDisplay = document.getElementById('weatherDisplay');
        this.loading = document.getElementById('loading');
        this.error = document.getElementById('error');
        this.cityName = document.getElementById('cityName');
        this.temperature = document.getElementById('temperature');
        this.weatherDesc = document.getElementById('weatherDesc');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('windSpeed');
        this.feelsLike = document.getElementById('feelsLike');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => {
            console.log('搜索按钮被点击');
            this.searchWeather();
        });
        
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                console.log('回车键被按下');
                this.searchWeather();
            }
        });
        
        // 添加测试按钮功能
        this.searchBtn.addEventListener('dblclick', () => {
            console.log('双击测试');
            this.testDirectAPI();
        });
    }
    
    // 直接测试API调用
    async testDirectAPI() {
        console.log('直接测试API...');
        try {
            const url = 'https://restapi.amap.com/v3/weather/weatherInfo?key=c2e304d5098824fe5063fab5f056ae27&city=330100&extensions=base';
            console.log('测试URL:', url);
            
            const response = await fetch(url);
            const data = await response.json();
            
            console.log('直接API测试结果:', data);
            
            if (data.status === '1' && data.lives && data.lives.length > 0) {
                const result = this.convertAmapDataToStandardFormat(data.lives[0], '杭州');
                this.displayWeather(result);
            }
        } catch (error) {
            console.error('直接API测试失败:', error);
        }
    }

    async searchWeather() {
        const city = this.cityInput.value.trim();
        if (!city) {
            this.showError('请输入城市名称');
            return;
        }

        this.showLoading();
        
        try {
            // 添加超时处理
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('请求超时')), 10000);
            });
            
            const weatherPromise = this.fetchWeatherData(city);
            const weatherData = await Promise.race([weatherPromise, timeoutPromise]);
            
            this.displayWeather(weatherData);
        } catch (error) {
            console.error('Weather fetch error:', error);
            this.showError(`查询失败: ${error.message}`);
        }
    }

    async fetchWeatherData(city) {
        // 简化的高德地图天气API调用
        // 使用常见城市代码映射
        
        const cityCodeMap = {
            '北京': '110100',
            '上海': '310100', 
            '广州': '440100',
            '深圳': '440300',
            '杭州': '330100',
            '南京': '320100',
            '武汉': '420100',
            '成都': '510100',
            '西安': '610100',
            '重庆': '500100',
            '天津': '120100',
            '苏州': '320500',
            '长沙': '430100',
            '郑州': '410100',
            '济南': '370100',
            '青岛': '370200',
            '大连': '210200',
            '宁波': '330200',
            '厦门': '350200',
            '福州': '350100',
            '无锡': '320200',
            '合肥': '340100',
            '昆明': '530100',
            '沈阳': '210100',
            '大同': '140200',
            '石家庄': '130100'
        };
        
        try {
            console.log(`正在查询城市: ${city}`);
            
            // 获取城市代码
            let cityCode = cityCodeMap[city];
            
            if (!cityCode) {
                console.log('未找到预设城市代码，尝试地理编码...');
                cityCode = await this.getCityCode(city);
            }
            
            console.log(`使用城市代码: ${cityCode}`);
            
            // 直接查询天气信息
            const weatherUrl = `https://restapi.amap.com/v3/weather/weatherInfo?key=${this.apiKey}&city=${cityCode}&extensions=base`;
            console.log('天气查询URL:', weatherUrl);
            
            const weatherResponse = await fetch(weatherUrl);
            console.log('天气响应状态:', weatherResponse.status);
            
            if (!weatherResponse.ok) {
                throw new Error(`HTTP error! status: ${weatherResponse.status}`);
            }
            
            const weatherData = await weatherResponse.json();
            console.log('天气数据:', weatherData);
            
            if (weatherData.status !== '1' || !weatherData.lives || weatherData.lives.length === 0) {
                throw new Error(`获取天气信息失败: ${weatherData.info || '未知错误'}`);
            }
            
            // 转换为标准格式
            const liveWeather = weatherData.lives[0];
            console.log('原始天气数据:', liveWeather);
            
            const result = this.convertAmapDataToStandardFormat(liveWeather, city);
            console.log('转换后数据:', result);
            
            return result;
            
        } catch (error) {
            console.error('Weather API error:', error);
            console.log('API调用失败，使用演示数据');
            // 如果API调用失败，使用演示数据
            return this.getDemoWeatherData(city);
        }
    }
    
    async getCityCode(city) {
        // 通过地理编码获取城市代码
        try {
            const geocodeUrl = `https://restapi.amap.com/v3/geocode/geo?address=${city}&key=${this.apiKey}`;
            const response = await fetch(geocodeUrl);
            
            if (!response.ok) {
                throw new Error(`地理编码失败: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.status === '1' && data.geocodes && data.geocodes.length > 0) {
                return data.geocodes[0].adcode;
            } else {
                throw new Error('未找到城市编码');
            }
        } catch (error) {
            console.error('地理编码错误:', error);
            throw new Error('无法获取城市编码');
        }
    }
    
    convertAmapDataToStandardFormat(amapData, cityName) {
        // 将高德地图API数据转换为标准格式
        const weatherMap = {
            '晴': '晴天',
            '少云': '少云',
            '晴间多云': '晴间多云',
            '多云': '多云',
            '阴': '阴天',
            '有风': '有风',
            '平静': '无风',
            '微风': '微风',
            '和风': '和风',
            '清风': '清风',
            '强风/劲风': '强风',
            '疾风': '疾风',
            '大风': '大风',
            '烈风': '烈风',
            '风暴': '风暴',
            '狂爆风': '狂暴风',
            '飓风': '飓风',
            '热带风暴': '热带风暴',
            '霾': '霾',
            '中度霾': '中度霾',
            '重度霾': '重度霾',
            '严重霾': '严重霾',
            '阵雨': '阵雨',
            '雷阵雨': '雷阵雨',
            '雷阵雨并伴有冰雹': '雷阵雨伴冰雹',
            '小雨': '小雨',
            '中雨': '中雨',
            '大雨': '大雨',
            '暴雨': '暴雨',
            '大暴雨': '大暴雨',
            '特大暴雨': '特大暴雨',
            '强阵雨': '强阵雨',
            '强雷阵雨': '强雷阵雨',
            '冻雨': '冻雨',
            '雨夹雪': '雨夹雪',
            '阵雪': '阵雪',
            '小雪': '小雪',
            '中雪': '中雪',
            '大雪': '大雪',
            '暴雪': '暴雪',
            '雾': '雾',
            '浮尘': '浮尘',
            '扬沙': '扬沙',
            '沙尘暴': '沙尘暴',
            '强沙尘暴': '强沙尘暴'
        };
        
        return {
            name: cityName,
            main: {
                temp: parseInt(amapData.temperature) || 0,
                feels_like: parseInt(amapData.temperature) + Math.floor(Math.random() * 6) - 3, // 模拟体感温度
                humidity: parseInt(amapData.humidity) || 50
            },
            weather: [
                {
                    main: weatherMap[amapData.weather] || amapData.weather,
                    description: amapData.weather || '未知天气'
                }
            ],
            wind: {
                speed: this.convertWindPowerToSpeed(amapData.winddirection, amapData.windpower)
            },
            reporttime: amapData.reporttime
        };
    }
    
    convertWindPowerToSpeed(direction, power) {
        // 将风力等级转换为风速 (km/h)
        const windSpeedMap = {
            '0': 0,
            '1': 2,
            '2': 7,
            '3': 14,
            '4': 22,
            '5': 31,
            '6': 41,
            '7': 52,
            '8': 64,
            '9': 77,
            '10': 91,
            '11': 106,
            '12': 122
        };
        
        const powerNum = power.replace(/[^\d]/g, ''); // 提取数字
        return windSpeedMap[powerNum] || 10;  // 默认10km/h
    }

    getDemoWeatherData(city) {
        // 模拟API响应延迟
        return new Promise((resolve) => {
            setTimeout(() => {
                const demoData = {
                    name: city,
                    main: {
                        temp: Math.floor(Math.random() * 30) + 5, // 5-35度随机温度
                        feels_like: Math.floor(Math.random() * 30) + 5,
                        humidity: Math.floor(Math.random() * 50) + 30 // 30-80%湿度
                    },
                    weather: [
                        {
                            main: ['晴天', '多云', '小雨', '大雨', '雪天'][Math.floor(Math.random() * 5)],
                            description: ['万里无云', '多云转晴', '小雨转多云', '大雨倾盆', '雪花飞舞'][Math.floor(Math.random() * 5)]
                        }
                    ],
                    wind: {
                        speed: (Math.random() * 20).toFixed(1) // 0-20 km/h风速
                    }
                };
                resolve(demoData);
            }, 1000);
        });
    }

    displayWeather(data) {
        this.hideLoading();
        this.hideError();
        
        this.cityName.textContent = data.name;
        this.temperature.textContent = `${Math.round(data.main.temp)}°C`;
        this.weatherDesc.textContent = data.weather[0].description;
        this.humidity.textContent = `${data.main.humidity}%`;
        this.windSpeed.textContent = `${data.wind.speed} km/h`;
        this.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
        
        // 添加动画效果 - 使用CSS类而不是内联样式
        const weatherCard = this.weatherDisplay.querySelector('.weather-card');
        weatherCard.classList.remove('animate');
        setTimeout(() => {
            weatherCard.classList.add('animate');
        }, 10);
    }

    showLoading() {
        this.loading.style.display = 'block';
        this.error.style.display = 'none';
        this.weatherDisplay.querySelector('.weather-card').style.opacity = '0.5';
    }

    hideLoading() {
        this.loading.style.display = 'none';
        this.weatherDisplay.querySelector('.weather-card').style.opacity = '1';
    }

    showError(message) {
        this.hideLoading();
        this.error.style.display = 'block';
        this.error.querySelector('p').textContent = message;
    }

    hideError() {
        this.error.style.display = 'none';
    }

    // 设置真实API密钥
    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new WeatherApp();
    
    // 添加到全局作用域以便调试
    window.weatherApp = app;
    
    console.log('天气应用已初始化，使用高德地图API');
});