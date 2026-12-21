export const PANEL_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>`;

export const PANEL_HTML = `<div class="sticky">
  <header class="top">
    <div class="title"><span class="logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="15" cy="7.5" r="1"/></svg></span><div><h1>Tuỳ chỉnh giao diện</h1><p>Áp dụng ngay, lưu trong trình duyệt này</p></div></div>
    <div class="topright"><label class="toggle" title="Bật / tắt tuỳ chỉnh (Alt+Shift+T)"><input type="checkbox" data-key="enabled" aria-label="Bật tuỳ chỉnh"><i></i></label><button type="button" class="x close" data-cwx-close aria-label="Đóng bảng tuỳ chỉnh" title="Đóng (Esc)">×</button></div>
  </header>

  <nav class="tabs" id="tabs" role="tablist">
    <button type="button" role="tab" data-tabbtn="bg">Nền</button>
    <button type="button" role="tab" data-tabbtn="panel">Panel</button>
    <button type="button" role="tab" data-tabbtn="greet">Lời chào</button>
    <button type="button" role="tab" data-tabbtn="more">Khác</button>
    <button type="button" role="tab" data-tabbtn="profile">Hồ sơ</button>
  </nav>
  </div>

  <main>
    <!-- ================= NỀN ================= -->
    <div class="tab" data-tab="bg">
      <div class="seg six" data-key="bgMode" role="group" aria-label="Kiểu nền">
        <button type="button" data-val="none">Mặc định</button>
        <button type="button" data-val="theme">Chủ đề</button>
        <button type="button" data-val="image">Liên kết</button>
        <button type="button" data-val="gallery">Tải lên</button>
        <button type="button" data-val="gradient">Gradient</button>
        <button type="button" data-val="color">Màu đơn</button>
      </div>

      <p class="hint" data-mode="none">Đang dùng giao diện gốc của app. Chọn một kiểu nền ở trên để bắt đầu.</p>

      <div class="themes" id="themes" data-mode="theme"></div>

      <section class="card" data-mode="color gradient">
        <label class="row"><span>Màu 1</span><input type="color" data-key="bgColor"></label>
        <label class="row" data-mode="gradient"><span>Màu 2</span><input type="color" data-key="bgColor2"></label>
        <label class="row" data-mode="gradient"><span>Góc</span><input type="range" data-key="bgAngle" min="0" max="360" data-unit="°"><output></output></label>
      </section>

      <section class="card" data-mode="gallery">
        <h3>Tải lên</h3>
        <div class="themes gal" id="gallery"></div>
        <p class="status" id="galStatus"></p>
        <input type="file" id="galFile" accept="image/*" hidden>
        <label class="row"><span>Lời chào đi kèm</span><select id="galTopic"></select></label>
        <label class="switchrow"><span>Tự đổi lời chào theo ảnh</span><span class="toggle"><input type="checkbox" data-key="greetLink"><i></i></span></label>
      </section>

      <section class="card" data-mode="image">
        <h3>Liên kết</h3>
        <label class="stack"><span>Link ảnh hoặc video (mp4, webm)</span><input type="text" id="urlInput" placeholder="https://..."></label>
        <p class="status" id="status"></p>
      </section>

      <section class="card" data-mode="image gallery">
        <h3>Vị trí và kích thước</h3>
        <div class="pv" id="posPreview" title="Kéo để dời ảnh, lăn chuột để phóng to / thu nhỏ"></div>
        <p class="fine pvnote">Kéo ảnh để dời, lăn chuột để thu phóng.</p>
        <label class="row"><span>Phạm vi</span>
          <select data-key="bgScope">
            <option value="full">Toàn bộ cửa sổ</option>
            <option value="frame">Trong khung chat</option>
          </select>
        </label>
        <label class="row"><span>Cách đặt</span>
          <select data-key="bgFit">
            <option value="auto">Tự động</option>
            <option value="cover">Phủ kín (có thể bị cắt)</option>
            <option value="contain">Vừa khung (thấy cả ảnh)</option>
            <option value="height">Khít chiều cao</option>
            <option value="width">Khít chiều rộng</option>
            <option value="stretch">Kéo giãn lấp đầy</option>
            <option value="original">Kích thước gốc</option>
          </select>
        </label>
        <label class="row"><span>Thu phóng</span><input type="range" data-key="bgZoom" min="50" max="300" step="5" data-unit="%"><output></output></label>
        <div class="posrow">
          <div class="pad" role="group" aria-label="Căn nhanh">
            <button type="button" data-pos="0,0" title="Trên trái"></button><button type="button" data-pos="50,0" title="Trên giữa"></button><button type="button" data-pos="100,0" title="Trên phải"></button>
            <button type="button" data-pos="0,50" title="Giữa trái"></button><button type="button" data-pos="50,50" title="Chính giữa"></button><button type="button" data-pos="100,50" title="Giữa phải"></button>
            <button type="button" data-pos="0,100" title="Dưới trái"></button><button type="button" data-pos="50,100" title="Dưới giữa"></button><button type="button" data-pos="100,100" title="Dưới phải"></button>
          </div>
          <div class="posranges">
            <label class="row"><span>Ngang</span><input type="range" data-key="bgPosX" min="0" max="100" data-unit="%"><output></output></label>
            <label class="row"><span>Dọc</span><input type="range" data-key="bgPosY" min="0" max="100" data-unit="%"><output></output></label>
          </div>
        </div>
        <label class="row"><span>Mờ ảnh</span><input type="range" data-key="bgBlur" min="0" max="20" data-unit="px"><output></output></label>
        <label class="row"><span>Mờ nền ngoài ảnh</span><input type="range" data-key="outerBlur" min="0" max="80" data-unit="px"><output></output></label>
      </section>

      <section class="card" data-mode="image gallery">
        <h3>Slideshow</h3>
        <label class="switchrow"><span>Tự đổi ảnh trong Tải lên</span><span class="toggle"><input type="checkbox" data-key="slideOn"><i></i></span></label>
        <label class="row" data-when="slideOn=true"><span>Đổi ảnh</span>
          <select data-key="slideEvery">
            <option value="chat">Mỗi cuộc chat mới</option>
            <option value="load">Mỗi lần mở trang</option>
            <option value="5">Mỗi 5 phút</option>
            <option value="10">Mỗi 10 phút</option>
            <option value="30">Mỗi 30 phút</option>
            <option value="60">Mỗi 1 giờ</option>
          </select>
        </label>
      </section>

      <section class="card" data-mode="theme image gallery gradient color">
        <h3>Hiệu ứng</h3>
        <label class="row"><span>Phủ lên nền</span>
          <select data-key="fxMode">
            <option value="none">Không</option>
            <option value="snow">Tuyết rơi</option>
            <option value="petals">Cánh hoa</option>
            <option value="rain">Mưa</option>
            <option value="sparkle">Lấp lánh</option>
            <option value="dust">Bụi vàng</option>
            <option value="bubbles">Bong bóng</option>
            <option value="stars">Sao lấp lánh</option>
          </select>
        </label>
        <label class="switchrow" data-mode="image gallery"><span>Ảnh dịch theo con trỏ</span><span class="toggle"><input type="checkbox" data-key="parallax"><i></i></span></label>
      </section>

      <section class="card" data-mode="image gallery">
        <div class="cardhead"><h3>Tinh chỉnh màu ảnh</h3><button type="button" class="link" data-resetimg>Đặt lại</button></div>
        <label class="row"><span>Độ sáng</span><input type="range" data-key="imgBright" min="30" max="170" data-unit="%"><output></output></label>
        <label class="row"><span>Tương phản</span><input type="range" data-key="imgContrast" min="30" max="170" data-unit="%"><output></output></label>
        <label class="row"><span>Bão hoà</span><input type="range" data-key="imgSat" min="0" max="250" data-unit="%"><output></output></label>
        <label class="row"><span>Xoay sắc</span><input type="range" data-key="imgHue" min="-180" max="180" data-unit="°"><output></output></label>
        <label class="row"><span>Đen trắng</span><input type="range" data-key="imgGray" min="0" max="100" data-unit="%"><output></output></label>
      </section>
    </div>

    <!-- ================= PANEL ================= -->
    <div class="tab" data-tab="panel">
      <p class="hint" data-mode="none">Cần chọn một hình nền ở tab Nền thì các tuỳ chọn panel mới có tác dụng.</p>

      <section class="card" data-mode="theme image gallery gradient color">
        <h3>Màu sắc panel</h3>
        <div class="seg four" data-key="panelTone" role="group" aria-label="Màu sắc panel">
          <button type="button" data-val="auto">Tự động</button>
          <button type="button" data-val="light">Sáng</button>
          <button type="button" data-val="dark">Tối</button>
          <button type="button" data-val="app">Theo app</button>
        </div>
        <p class="status" id="toneInfo"></p>
        <label class="row"><span>Ngả theo nền</span><input type="range" data-key="tintAmount" min="0" max="100" data-unit="%"><output></output></label>
        <p class="fine">Panel gồm sidebar (lịch sử chat), thanh tên chat, ô nhập và bong bóng. Tự động: tông theo màu của nền; "Ngả theo nền" pha màu nền vào các panel, kéo về 0% để dùng màu gốc của app.</p>
      </section>

      <section class="card" data-mode="theme image gallery gradient color">
        <h3>Màu nền so với panel</h3>
        <div class="seg two" data-key="bgMatch" role="group" aria-label="Màu nền so với panel">
          <button type="button" data-val="same">Cùng màu panel</button>
          <button type="button" data-val="inverse">Ngược màu panel</button>
        </div>
        <p class="fine" id="matchInfo"></p>
        <label class="row"><span>Mức chỉnh nền</span><input type="range" data-key="bgDim" min="0" max="80" data-unit="%"><output></output></label>
      </section>

      <section class="card" data-mode="theme image gallery gradient color">
        <h3>Độ trong suốt</h3>
        <label class="row" data-scope="frame" data-mode="image gallery"><span>Sidebar / tên</span><input type="range" data-key="sideOpacity" min="0" max="100" data-unit="%"><output></output></label>
        <label class="row"><span>Độ đặc panel</span><input type="range" data-key="panelOpacity" min="0" max="100" data-unit="%"><output></output></label>
        <label class="row"><span>Mờ kính</span><input type="range" data-key="panelBlur" min="0" max="30" data-unit="px"><output></output></label>
      </section>
    </div>

    <!-- ================= LỜI CHÀO ================= -->
    <div class="tab" data-tab="greet">
      <div class="preview" id="greetPreviewBox" data-when="greetOn=true"><span class="pi" id="greetPreviewIcon"></span><span id="greetPreview" lang="vi"></span></div>
      <div class="shufflerow" data-when="greetOn=true;greetMode=random"><button type="button" class="btn" id="shuffleGreet">🎲 Đổi câu chào khác</button></div>
      <section class="card">
        <label class="switchrow"><span>Hiện lời chào khi chưa có tin nhắn</span><span class="toggle"><input type="checkbox" data-key="greetOn"><i></i></span></label>
        <label class="row" data-when="greetOn=true"><span>Nội dung</span>
          <select data-key="greetMode">
            <option value="random">Ngẫu nhiên</option>
            <option value="time">Theo giờ trong ngày</option>
            <option value="help">Câu gốc (giúp được gì)</option>
            <option value="custom">Tự đặt</option>
          </select>
        </label>
        <label class="row" data-when="greetOn=true;greetMode=random"><span>Chủ đề</span>
          <select data-key="greetTopic" id="greetTopic"></select>
        </label>
        <label class="stack" data-when="greetOn=true;greetMode=random;greetTopic=mine|all"><span>Câu của bạn, mỗi dòng một câu ({name}, {time})</span><textarea data-key="greetLines" rows="4" maxlength="6000" placeholder="{time}, {name}! Hôm nay làm gì nào?"></textarea></label>
        <label class="stack" data-when="greetOn=true;greetMode=custom"><span>Câu tự đặt, dùng {name} và {time}</span><input type="text" data-key="greetCustom" maxlength="120" placeholder="{time}, {name}! Hôm nay làm gì nào?"></label>
        <label class="row" data-when="greetOn=true;greetMode=random|time|custom"><span>Tên của bạn</span><input type="text" data-key="greetName" maxlength="40" placeholder="Để trống nếu không muốn"></label>
        <label class="row" data-when="greetOn=true;greetMode=random|time|help"><span>Ngôn ngữ</span>
          <select data-key="greetLang">
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </label>
        <label class="switchrow" data-when="greetOn=true;greetMode=random|time"><span>Chào riêng ngày lễ, Tết</span><span class="toggle"><input type="checkbox" data-key="greetOccasion"><i></i></span></label>
        <label class="row" data-when="greetOn=true;greetMode=random|time"><span>Xem thử dịp</span><select data-key="greetDemo" id="greetDemo"></select></label>
        <p class="fine" id="demoNote" data-when="greetOn=true;greetMode=random|time">Đang xem thử một dịp. Chọn "Theo ngày thật" để trở lại bình thường (tự trở lại khi đóng bảng này).</p>
        <label class="row" data-when="greetOn=true;greetMode=random|time;greetOccasion=true"><span>Sinh nhật</span><input type="text" data-key="greetBirthday" maxlength="5" placeholder="dd/mm, để trống nếu không"></label>
        <label class="row" data-when="greetOn=true"><span>Hiệu ứng chữ</span>
          <select data-key="greetAnim">
            <option value="fade">Hiện mờ dần</option>
            <option value="words">Từng chữ một</option>
            <option value="off">Không</option>
          </select>
        </label>
        <label class="row" data-when="greetOn=true"><span>Font lời chào</span><select data-key="greetFont" id="greetFont"></select></label>
        <div class="row" data-when="greetOn=true"><span>Bố cục</span>
          <div class="seg two" data-key="greetLayout" role="group" aria-label="Bố cục">
            <button type="button" data-val="inline">Ngang</button>
            <button type="button" data-val="stacked">Dọc</button>
          </div>
        </div>
        <label class="switchrow" data-when="greetOn=true"><span>Hiện biểu tượng ✳</span><span class="toggle"><input type="checkbox" data-key="greetIcon"><i></i></span></label>
        <label class="row" data-when="greetOn=true;greetIcon=true"><span>Cỡ biểu tượng</span><input type="range" data-key="greetIconSize" min="24" max="120" step="2" data-unit="px"><output></output></label>
        <div class="row" data-when="greetOn=true;greetIcon=true"><span>Màu biểu tượng</span><input type="color" data-key="greetIconColor"><em class="note"></em><button class="x" data-reset="greetIconColor" title="Về màu cam gốc">×</button></div>
      </section>
      <p class="fine pad-x">Lời chào chỉ hiện ở khung chat còn trống, nằm giữa vùng trò chuyện. Chế độ ngẫu nhiên chọn một câu mới mỗi khi mở cuộc trò chuyện mới. Câu có thể chứa tên bạn nếu bạn điền ở ô "Tên của bạn".</p>
    </div>

    <!-- ================= KHÁC ================= -->
    <div class="tab" data-tab="more">
      <section class="card">
        <h3>Màu bảng tuỳ chỉnh</h3>
        <div class="row"><span>Màu</span><input type="color" data-key="extColor"><em class="note"></em><button class="x" data-reset="extColor" title="Về màu cam mặc định">×</button></div>
        <p class="fine">Màu nhấn của chính bảng tuỳ chỉnh này (mặc định cam).</p>
      </section>

      <section class="card">
        <h3>Màu nút gửi</h3>
        <div class="seg two" data-key="accentMode" role="group" aria-label="Màu nhấn">
          <button type="button" data-val="single">Màu tuỳ chọn</button>
          <button type="button" data-val="off">Màu cam gốc</button>
        </div>
        <div class="row" data-when="accentMode=single"><span>Màu</span><input type="color" data-key="accentSingle"><em class="note"></em><button class="x" data-resetdef="accentSingle" title="Về mặc định">×</button></div>
        <p class="fine">Áp dụng cho nút gửi, New Chat và Đăng nhập.</p>
      </section>

      <section class="card" id="avatarCard">
        <h3>Avatar của Claude</h3>
        <div class="seg three" data-key="avatarMode" role="group" aria-label="Avatar">
          <button type="button" data-val="default">Mặc định</button>
          <button type="button" data-val="bg">Ảnh nền</button>
          <button type="button" data-val="image">Ảnh riêng</button>
        </div>
        <div class="row" data-when="avatarMode=image"><span>Ảnh</span><button type="button" class="btn" id="pickAvatar">Chọn ảnh</button><input type="file" id="avatarFile" accept="image/*" hidden></div>
        <div class="row" data-when="avatarMode=image"><span>Hoặc link</span><input type="text" id="avatarUrl" maxlength="2000" placeholder="https://... (dán link ảnh, Enter)"></div>
        <div class="avrow" data-when="avatarMode=bg|image"><span class="avpv" id="avatarPreview"><i></i></span></div>
        <label class="row" data-when="avatarMode=bg|image"><span>Cỡ</span><input type="range" data-key="avatarSize" min="20" max="56" data-unit="px"><output></output></label>
        <label class="row" data-when="avatarMode=bg|image"><span>Thu phóng</span><input type="range" data-key="avatarZoom" min="100" max="400" step="5" data-unit="%"><output></output></label>
        <label class="row" data-when="avatarMode=bg|image"><span>Ngang</span><input type="range" data-key="avatarPosX" min="0" max="100" data-unit="%"><output></output></label>
        <label class="row" data-when="avatarMode=bg|image"><span>Dọc</span><input type="range" data-key="avatarPosY" min="0" max="100" data-unit="%"><output></output></label>
        <p class="fine" data-when="avatarMode=bg">Cắt từ ảnh nền đang dùng (cần chế độ Liên kết hoặc Tải lên). Nếu nền không phải ảnh, avatar dùng Ảnh riêng đã chọn.</p>
        <p class="fine warn" id="avatarWarn" hidden></p>
        <p class="fine" data-when="avatarMode=image">Kéo thả hoặc dán (Ctrl+V) ảnh vào đây cũng được.</p>
        <p class="fine" id="avatarStatus" role="status"></p>
      </section>

      <section class="card">
        <h3>Tab trình duyệt</h3>
        <label class="row"><span>Tiêu đề</span><input type="text" data-key="tabTitle" maxlength="60" placeholder="Mặc định"></label>
        <label class="row"><span>Icon (emoji)</span><input type="text" data-key="tabIcon" maxlength="4" placeholder="🌙"></label>
      </section>

      <section class="card">
        <h3>Màu sắc</h3>
        <div class="row"><span>Bong bóng của bạn</span><input type="color" data-key="userBubble"><em class="note"></em><button class="x" data-reset="userBubble" title="Về mặc định">×</button></div>
        <div class="row"><span>Bong bóng Claude</span><input type="color" data-key="aiBubble"><em class="note"></em><button class="x" data-reset="aiBubble" title="Về mặc định">×</button></div>
        <div class="row"><span>Màu chữ</span><input type="color" data-key="textColor"><em class="note"></em><button class="x" data-reset="textColor" title="Về mặc định">×</button></div>
      </section>

      <section class="card">
        <h3>Chữ và bố cục</h3>
        <label class="row"><span>Font web</span><select data-key="fontWeb" id="fontWeb"></select></label>
        <label class="stack"><span>Hoặc font cài trong máy</span>
          <input type="text" data-key="font" list="fonts" placeholder="Mặc định">
          <datalist id="fonts">
            <option value="system-ui, sans-serif">
            <option value="Georgia, serif">
            <option value="'Times New Roman', serif">
            <option value="ui-monospace, Menlo, Consolas, monospace">
            <option value="'Comic Sans MS', cursive">
          </datalist>
        </label>
        <label class="row"><span>Cỡ chữ</span><input type="range" data-key="fontSize" min="11" max="22" data-unit="px"><output></output></label>
        <label class="row"><span>Độ rộng khung chat</span><input type="range" data-key="contentWidth" min="500" max="1400" step="10" data-unit="px"><output></output></label>
        <label class="row"><span>Bo góc bong bóng</span><input type="range" data-key="radius" min="0" max="28" data-unit="px"><output></output></label>
      </section>

      <section class="card">
        <h3>Phím tắt</h3>
        <p class="fine"><b>Alt+Shift+T</b> bật / tắt tuỳ chỉnh. <b>Alt+Shift+N</b> đổi ảnh nền khác. <b>Alt+Shift+C</b> mở / đóng bảng này.</p>
      </section>

      <section class="card">
        <h3>Ẩn / hiện</h3>
        <label class="switchrow"><span>Ẩn chọn model</span><span class="toggle"><input type="checkbox" data-key="hideModel"><i></i></span></label>
        <label class="switchrow"><span>Ẩn avatar</span><span class="toggle"><input type="checkbox" data-key="hideAvatars"><i></i></span></label>
        <label class="switchrow"><span>Ẩn nút đính kèm</span><span class="toggle"><input type="checkbox" data-key="hideAttach"><i></i></span></label>
        <label class="switchrow"><span>Ẩn logo ở sidebar</span><span class="toggle"><input type="checkbox" data-key="hideBrand"><i></i></span></label>
        <label class="switchrow"><span>Tắt hiệu ứng chuyển động</span><span class="toggle"><input type="checkbox" data-key="noAnim"><i></i></span></label>
      </section>
    </div>

    <!-- ================= HỒ SƠ ================= -->
    <div class="tab" data-tab="profile">
      <section class="card">
        <h3>Hồ sơ cài đặt</h3>
        <div class="row"><input type="text" id="profName" maxlength="24" placeholder="Tên hồ sơ"><button type="button" class="btn" id="profSave">Lưu hiện tại</button></div>
        <div class="proflist" id="profList"></div>
        <p class="fine" id="profEmpty">Chưa có hồ sơ. Chỉnh giao diện như ý rồi bấm "Lưu hiện tại".</p>
      </section>

      <section class="card">
        <h3>Tự đổi theo giờ</h3>
        <label class="switchrow"><span>Đổi hồ sơ ban ngày / ban đêm</span><span class="toggle"><input type="checkbox" data-key="schedOn"><i></i></span></label>
        <div class="row" data-when="schedOn=true"><span>Ban ngày</span><select data-key="schedDay" id="schedDay"></select><input type="time" data-key="schedDayFrom"></div>
        <div class="row" data-when="schedOn=true"><span>Ban đêm</span><select data-key="schedNight" id="schedNight"></select><input type="time" data-key="schedNightFrom"></div>
        <p class="fine" data-when="schedOn=true">Giờ ở bên phải là lúc bắt đầu. Hồ sơ theo giờ phủ lên cài đặt hiện tại.</p>
      </section>

      <section class="card">
        <h3>Sao lưu</h3>
        <div class="row"><button type="button" class="btn" id="exportBtn">Xuất file</button><button type="button" class="btn" id="importBtn">Nhập file</button><input type="file" id="importFile" accept="application/json,.json" hidden></div>
        <p class="status" id="ioStatus"></p>
        <p class="fine">File xuất từ extension Claude Web Client Customizer (v2.x) nhập vào đây được.</p>
      </section>
    </div>
  </main>

  <footer>
    <p class="fine warn" id="saveWarn" role="alert" hidden></p>
    <button type="button" id="reset" class="btn danger">Đặt lại tất cả</button>
  </footer>
`;
