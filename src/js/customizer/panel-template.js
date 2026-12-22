export const PANEL_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>`;

export const PANEL_HTML = `<div class="sticky">
  <header class="top">
    <div class="title"><div><h1>Tuỳ chỉnh giao diện</h1><p>Xem trước ngay · lưu khi bạn sẵn sàng</p></div></div>
    <div class="topright"><label class="toggle" title="Bật / tắt tuỳ chỉnh (Alt+Shift+T)"><input type="checkbox" data-key="enabled" aria-label="Bật tuỳ chỉnh"><i></i></label><button type="button" class="x close" data-cwx-close aria-label="Đóng bảng tuỳ chỉnh" title="Đóng (Esc)">×</button></div>
  </header>
  <nav class="tabs" id="tabs" role="tablist" aria-label="Nhóm tuỳ chỉnh">
    <button type="button" role="tab" data-tabbtn="bg">Nền</button>
    <button type="button" role="tab" data-tabbtn="panel">Giao diện</button>
    <button type="button" role="tab" data-tabbtn="greet">Cá nhân hóa</button>
    <button type="button" role="tab" data-tabbtn="profile">Hồ sơ</button>
  </nav>
</div>

<main>
  <div class="tab" data-tab="bg">
    <div class="section-intro"><h2>Nền của bạn</h2><p>Chọn một kiểu nền để xem trước ngay trong ứng dụng.</p></div>
    <section class="choice-section">
      <h3>Chọn kiểu nền</h3>
      <div class="seg choice-grid" data-key="bgMode" role="group" aria-label="Kiểu nền">
        <button type="button" data-val="theme"><span class="choice-icon">✦</span><span>Chủ đề có sẵn</span></button>
        <button type="button" data-val="gallery"><span class="choice-icon">▧</span><span>Ảnh của tôi</span></button>
        <button type="button" data-val="image"><span class="choice-icon">↗</span><span>Từ đường dẫn</span></button>
        <button type="button" data-val="color"><span class="choice-icon">◉</span><span>Một màu</span></button>
        <button type="button" data-val="gradient"><span class="choice-icon">◒</span><span>Dải màu</span></button>
        <button type="button" data-val="none"><span class="choice-icon">○</span><span>Mặc định</span></button>
      </div>
    </section>

    <section class="content-group" data-mode="theme">
      <div class="group-heading"><div><h3>Chủ đề có sẵn</h3><p>Chọn một phong cách để áp dụng thử.</p></div></div>
      <div class="themes" id="themes"></div>
    </section>

    <section class="content-group" data-mode="gallery">
      <div class="group-heading"><div><h3>Ảnh của tôi</h3><p>Ảnh tải lên chỉ được lưu khi bạn nhấn Lưu thay đổi.</p></div></div>
      <div class="themes gal" id="gallery"></div>
      <input type="file" id="galFile" accept="image/*" hidden>
      <p class="status" id="galStatus" role="status"></p>
      <label class="stack"><span>Lời chào đi kèm ảnh</span><select id="galTopic"></select></label>
      <label class="switchrow"><span>Đổi lời chào theo ảnh</span><span class="toggle"><input type="checkbox" data-key="greetLink"><i></i></span></label>
    </section>

    <section class="content-group" data-mode="image">
      <div class="group-heading"><div><h3>Từ đường dẫn</h3><p>Dán địa chỉ ảnh hoặc video MP4/WebM.</p></div></div>
      <label class="stack"><span>Đường dẫn media</span><input type="text" id="urlInput" placeholder="https://example.com/image.jpg" autocomplete="url"></label>
      <p class="status" id="status" role="status"></p>
    </section>

    <section class="content-group" data-mode="color gradient">
      <div class="group-heading"><div><h3>Màu sắc</h3><p data-mode="color">Chọn một màu nền đơn.</p><p data-mode="gradient">Kết hợp hai màu và điều chỉnh hướng chuyển.</p></div></div>
      <label class="row"><span>Màu thứ nhất</span><input type="color" data-key="bgColor"></label>
      <label class="row" data-mode="gradient"><span>Màu thứ hai</span><input type="color" data-key="bgColor2"></label>
      <label class="row" data-mode="gradient"><span>Góc chuyển màu</span><output></output><input type="range" data-key="bgAngle" min="0" max="360" data-unit="°"></label>
    </section>

    <section class="content-group" data-mode="image gallery">
      <div class="group-heading"><div><h3>Điều chỉnh ảnh nền</h3><p>Kéo ảnh để căn vị trí hoặc dùng các nút điều khiển.</p></div></div>
      <div class="pv" id="posPreview" title="Kéo để đổi vị trí ảnh"></div>
      <p class="fine pvnote">Kéo để di chuyển ảnh. Có thể dùng thanh thu phóng bên dưới.</p>
      <div class="zoom-controls">
        <button type="button" class="btn" data-zoom="-5" aria-label="Thu nhỏ ảnh">−</button>
        <label class="row"><span>Thu phóng</span><output></output><input type="range" data-key="bgZoom" min="50" max="300" step="5" data-unit="%"></label>
        <button type="button" class="btn" data-zoom="5" aria-label="Phóng to ảnh">+</button>
        <button type="button" class="btn" data-pos="50,50">Căn giữa</button>
      </div>
      <label class="stack"><span>Phạm vi hiển thị</span><select data-key="bgScope"><option value="full">Toàn bộ cửa sổ</option><option value="frame">Khu vực chat</option></select></label>
      <label class="stack"><span>Cách hiển thị ảnh</span><select data-key="bgFit">
        <option value="auto">Tự động</option><option value="cover">Phủ kín (có thể cắt ảnh)</option><option value="contain">Vừa khung (hiện toàn bộ ảnh)</option><option value="height">Khít chiều cao</option><option value="width">Khít chiều rộng</option><option value="stretch">Kéo giãn lấp đầy</option><option value="original">Kích thước gốc</option>
      </select></label>
      <div class="position-controls">
        <div class="pad" role="group" aria-label="Căn chỉnh nhanh">
          <button type="button" data-pos="0,0" title="Trên trái"></button><button type="button" data-pos="50,0" title="Trên giữa"></button><button type="button" data-pos="100,0" title="Trên phải"></button>
          <button type="button" data-pos="0,50" title="Giữa trái"></button><button type="button" data-pos="50,50" title="Chính giữa"></button><button type="button" data-pos="100,50" title="Giữa phải"></button>
          <button type="button" data-pos="0,100" title="Dưới trái"></button><button type="button" data-pos="50,100" title="Dưới giữa"></button><button type="button" data-pos="100,100" title="Dưới phải"></button>
        </div>
        <div class="position-sliders">
          <label class="row"><span>Vị trí ngang</span><output></output><input type="range" data-key="bgPosX" min="0" max="100" data-unit="%"></label>
          <label class="row"><span>Vị trí dọc</span><output></output><input type="range" data-key="bgPosY" min="0" max="100" data-unit="%"></label>
        </div>
      </div>
    </section>

    <details class="advanced">
      <summary>Tùy chỉnh nâng cao</summary>
      <div class="advanced-content">
        <section class="content-group" data-mode="image gallery">
          <h3>Tinh chỉnh hình ảnh</h3>
          <div class="cardhead"><p class="fine">Đặt lại các giá trị màu ảnh</p><button type="button" class="link" data-resetimg>Đặt lại</button></div>
          <label class="row"><span>Độ sáng</span><output></output><input type="range" data-key="imgBright" min="30" max="170" data-unit="%"></label>
          <label class="row"><span>Tương phản</span><output></output><input type="range" data-key="imgContrast" min="30" max="170" data-unit="%"></label>
          <label class="row"><span>Độ bão hòa</span><output></output><input type="range" data-key="imgSat" min="0" max="250" data-unit="%"></label>
          <label class="row"><span>Xoay sắc</span><output></output><input type="range" data-key="imgHue" min="-180" max="180" data-unit="°"></label>
          <label class="row"><span>Đen trắng</span><output></output><input type="range" data-key="imgGray" min="0" max="100" data-unit="%"></label>
          <label class="row"><span>Mờ ảnh</span><output></output><input type="range" data-key="bgBlur" min="0" max="20" data-unit="px"></label>
          <label class="row"><span>Mờ nền phía sau</span><output></output><input type="range" data-key="outerBlur" min="0" max="80" data-unit="px"></label>
        </section>
        <section class="content-group">
          <h3>Hiệu ứng</h3>
          <label class="stack"><span>Hiệu ứng phủ lên nền</span><select data-key="fxMode">
            <option value="none">Không dùng</option><option value="snow">Tuyết rơi</option><option value="petals">Cánh hoa</option><option value="rain">Mưa</option><option value="sparkle">Lấp lánh</option><option value="dust">Bụi vàng</option><option value="bubbles">Bong bóng</option><option value="stars">Sao lấp lánh</option>
          </select></label>
          <label class="switchrow" data-mode="image gallery"><span>Ảnh dịch theo con trỏ</span><span class="toggle"><input type="checkbox" data-key="parallax"><i></i></span></label>
        </section>
        <section class="content-group" data-mode="image gallery">
          <h3>Tự động đổi ảnh</h3>
          <label class="switchrow"><span>Bật slideshow</span><span class="toggle"><input type="checkbox" data-key="slideOn"><i></i></span></label>
          <label class="stack" data-when="slideOn=true"><span>Thời điểm đổi ảnh</span><select data-key="slideEvery">
            <option value="chat">Mỗi cuộc chat mới</option><option value="load">Mỗi lần mở trang</option><option value="5">Mỗi 5 phút</option><option value="10">Mỗi 10 phút</option><option value="30">Mỗi 30 phút</option><option value="60">Mỗi 1 giờ</option>
          </select></label>
        </section>
      </div>
    </details>
  </div>

  <div class="tab" data-tab="panel">
    <div class="section-intro"><h2>Giao diện ứng dụng</h2><p>Điều chỉnh màu sắc và độ trong suốt của các thành phần chat.</p></div>
    <section class="content-group">
      <h3>Chế độ sáng/tối của ứng dụng</h3>
      <div class="seg two" data-key="appTheme" role="group" aria-label="Chế độ sáng tối">
        <button type="button" data-val="dark">Tối</button><button type="button" data-val="light">Sáng</button>
      </div>
      <p class="fine">Mặc định là chế độ tối. Thay đổi sẽ được lưu cùng các tùy chỉnh khác.</p>
    </section>
    <section class="content-group">
      <h3>Tông màu</h3>
      <div class="seg tone-grid" data-key="panelTone" role="group" aria-label="Tông màu giao diện">
        <button type="button" data-val="auto">Tự động</button><button type="button" data-val="light">Sáng</button><button type="button" data-val="dark">Tối</button><button type="button" data-val="app">Theo ứng dụng</button>
      </div>
      <p class="status" id="toneInfo"></p>
    </section>
    <section class="content-group">
      <h3>Pha màu nền vào giao diện</h3>
      <label class="row"><span>Mức pha màu</span><output></output><input type="range" data-key="tintAmount" min="0" max="100" data-unit="%"></label>
      <p class="fine">Điều chỉnh màu của thanh bên, thanh tiêu đề, vùng nhập và bong bóng.</p>
    </section>
    <section class="content-group">
      <h3>Tương phản nền và bảng giao diện</h3>
      <div class="seg two" data-key="bgMatch" role="group" aria-label="Tương phản màu nền">
        <button type="button" data-val="same">Cùng tông</button><button type="button" data-val="inverse">Tương phản</button>
      </div>
      <p class="fine" id="matchInfo"></p>
      <label class="row"><span>Điều chỉnh độ sáng nền</span><output></output><input type="range" data-key="bgDim" min="0" max="80" data-unit="%"></label>
    </section>
    <section class="content-group">
      <h3>Độ trong suốt và hiệu ứng kính</h3>
      <label class="row" data-scope="frame" data-mode="image gallery"><span>Thanh bên và tiêu đề</span><output></output><input type="range" data-key="sideOpacity" min="0" max="100" data-unit="%"></label>
      <label class="row"><span>Bảng giao diện</span><output></output><input type="range" data-key="panelOpacity" min="0" max="100" data-unit="%"></label>
      <label class="row"><span>Độ mờ kính</span><output></output><input type="range" data-key="panelBlur" min="0" max="30" data-unit="px"></label>
    </section>
    <section class="content-group">
      <h3>Màu sắc riêng</h3>
      <label class="row"><span>Màu nút gửi và điểm nhấn</span><input type="color" data-key="accentSingle"><button type="button" class="link" data-resetdef="accentSingle">Đặt lại</button></label>
      <div class="seg two" data-key="accentMode" role="group" aria-label="Màu nút gửi"><button type="button" data-val="single">Màu tùy chỉnh</button><button type="button" data-val="off">Màu mặc định</button></div>
      <p class="status" id="accentInfo"></p>
      <label class="row"><span>Màu bảng tùy chỉnh</span><input type="color" data-key="extColor"><button type="button" class="link" data-reset="extColor">Đặt lại</button></label>
      <label class="row"><span>Màu bong bóng của bạn</span><input type="color" data-key="userBubble"><em class="note"></em><button type="button" class="link" data-reset="userBubble">Đặt lại</button></label>
      <label class="row"><span>Màu bong bóng Claude</span><input type="color" data-key="aiBubble"><em class="note"></em><button type="button" class="link" data-reset="aiBubble">Đặt lại</button></label>
      <label class="row"><span>Màu chữ</span><input type="color" data-key="textColor"><em class="note"></em><button type="button" class="link" data-reset="textColor">Đặt lại</button></label>
    </section>
  </div>

  <div class="tab" data-tab="greet">
    <div class="section-intro"><h2>Cá nhân hóa</h2><p>Điều chỉnh lời chào, avatar, chữ và các tiện ích hiển thị.</p></div>
    <section class="content-group">
      <h3>Lời chào</h3>
      <div class="preview" id="greetPreviewBox" data-when="greetOn=true"><span class="pi" id="greetPreviewIcon"></span><span id="greetPreview" lang="vi"></span></div>
      <div class="shufflerow" data-when="greetOn=true;greetMode=random"><button type="button" class="btn" id="shuffleGreet">Đổi câu chào xem thử</button></div>
      <label class="switchrow"><span>Hiện lời chào khi chat trống</span><span class="toggle"><input type="checkbox" data-key="greetOn"><i></i></span></label>
      <label class="stack" data-when="greetOn=true"><span>Kiểu lời chào</span><select data-key="greetMode"><option value="random">Ngẫu nhiên</option><option value="time">Theo giờ trong ngày</option><option value="help">Câu chào mặc định</option><option value="custom">Tự đặt</option></select></label>
      <label class="stack" data-when="greetOn=true;greetMode=random"><span>Chủ đề</span><select data-key="greetTopic" id="greetTopic"></select></label>
      <label class="stack" data-when="greetOn=true;greetMode=random;greetTopic=mine|all"><span>Câu của bạn, mỗi dòng một câu ({name}, {time})</span><textarea data-key="greetLines" rows="4" maxlength="6000" placeholder="{time}, {name}! Hôm nay làm gì nào?"></textarea></label>
      <label class="stack" data-when="greetOn=true;greetMode=custom"><span>Câu tự đặt, dùng {name} và {time}</span><input type="text" data-key="greetCustom" maxlength="120" placeholder="{time}, {name}! Hôm nay làm gì nào?"></label>
      <label class="stack" data-when="greetOn=true;greetMode=random|time|custom"><span>Tên hiển thị trong lời chào</span><input type="text" data-key="greetName" maxlength="40" placeholder="Để trống nếu không muốn"></label>
      <label class="stack" data-when="greetOn=true;greetMode=random|time|help"><span>Ngôn ngữ</span><select data-key="greetLang"><option value="vi">Tiếng Việt</option><option value="en">English</option></select></label>
      <label class="switchrow" data-when="greetOn=true;greetMode=random|time"><span>Lời chào riêng ngày lễ, Tết</span><span class="toggle"><input type="checkbox" data-key="greetOccasion"><i></i></span></label>
      <label class="stack" data-when="greetOn=true;greetMode=random|time"><span>Xem thử dịp</span><select data-key="greetDemo" id="greetDemo"></select></label>
      <p class="fine" id="demoNote" data-when="greetOn=true;greetMode=random|time">Chọn “Theo ngày thật” để quay lại lời chào theo ngày.</p>
      <label class="stack" data-when="greetOn=true;greetMode=random|time;greetOccasion=true"><span>Ngày sinh nhật (dd/mm)</span><input type="text" data-key="greetBirthday" maxlength="5" placeholder="dd/mm"></label>
      <label class="stack" data-when="greetOn=true"><span>Hiệu ứng chữ</span><select data-key="greetAnim"><option value="fade">Hiện mờ dần</option><option value="words">Từng chữ một</option><option value="off">Không</option></select></label>
      <label class="stack" data-when="greetOn=true"><span>Font lời chào</span><select data-key="greetFont" id="greetFont"></select></label>
      <div class="field-group" data-when="greetOn=true"><span class="field-label">Bố cục lời chào</span><div class="seg two" data-key="greetLayout" role="group" aria-label="Bố cục lời chào"><button type="button" data-val="inline">Ngang</button><button type="button" data-val="stacked">Dọc</button></div></div>
      <label class="switchrow" data-when="greetOn=true"><span>Hiện biểu tượng</span><span class="toggle"><input type="checkbox" data-key="greetIcon"><i></i></span></label>
      <label class="row" data-when="greetOn=true;greetIcon=true"><span>Cỡ biểu tượng</span><output></output><input type="range" data-key="greetIconSize" min="24" max="120" step="2" data-unit="px"></label>
      <label class="row" data-when="greetOn=true;greetIcon=true"><span>Màu biểu tượng</span><input type="color" data-key="greetIconColor"><button type="button" class="link" data-reset="greetIconColor">Đặt lại</button></label>
    </section>
    <section class="content-group" id="avatarCard">
      <h3>Avatar Claude</h3>
      <div class="seg three" data-key="avatarMode" role="group" aria-label="Avatar"><button type="button" data-val="default">Mặc định</button><button type="button" data-val="bg">Ảnh nền</button><button type="button" data-val="image">Ảnh riêng</button></div>
      <div class="field-group" data-when="avatarMode=image"><span class="field-label">Chọn ảnh</span><button type="button" class="btn" id="pickAvatar">Tải ảnh lên</button><input type="file" id="avatarFile" accept="image/*" hidden></div>
      <label class="stack" data-when="avatarMode=image"><span>Hoặc dùng đường dẫn ảnh</span><input type="text" id="avatarUrl" maxlength="2000" placeholder="https://example.com/avatar.jpg"></label>
      <div class="avrow" data-when="avatarMode=bg|image"><span class="avpv" id="avatarPreview"><i></i></span></div>
      <label class="row" data-when="avatarMode=bg|image"><span>Kích thước avatar</span><output></output><input type="range" data-key="avatarSize" min="20" max="56" data-unit="px"></label>
      <details class="advanced" data-when="avatarMode=bg|image"><summary>Điều chỉnh ảnh avatar</summary>
        <label class="row"><span>Thu phóng</span><output></output><input type="range" data-key="avatarZoom" min="100" max="400" step="5" data-unit="%"></label>
        <label class="row"><span>Vị trí ngang</span><output></output><input type="range" data-key="avatarPosX" min="0" max="100" data-unit="%"></label>
        <label class="row"><span>Vị trí dọc</span><output></output><input type="range" data-key="avatarPosY" min="0" max="100" data-unit="%"></label>
      </details>
      <p class="fine" data-when="avatarMode=bg">Dùng ảnh nền làm avatar. Nếu nền không phải ảnh, avatar sẽ dùng ảnh riêng đã chọn.</p>
      <p class="fine warn" id="avatarWarn" hidden></p><p class="fine" data-when="avatarMode=image">Bạn cũng có thể kéo thả hoặc dán ảnh vào bảng này.</p><p class="status" id="avatarStatus" role="status"></p>
    </section>
    <details class="advanced">
      <summary>Chữ, bố cục và tiện ích</summary>
      <div class="advanced-content">
        <label class="stack"><span>Font chữ ứng dụng</span><select data-key="fontWeb" id="fontWeb"></select></label>
        <label class="stack"><span>Hoặc font có trên thiết bị</span><input type="text" data-key="font" list="fonts" placeholder="Mặc định">
          <datalist id="fonts"><option value="system-ui, sans-serif"><option value="Georgia, serif"><option value="'Times New Roman', serif"><option value="ui-monospace, Menlo, Consolas, monospace"><option value="'Comic Sans MS', cursive"></datalist>
        </label>
        <label class="row"><span>Cỡ chữ</span><output></output><input type="range" data-key="fontSize" min="11" max="22" data-unit="px"></label>
        <label class="row"><span>Độ rộng khung chat</span><output></output><input type="range" data-key="contentWidth" min="500" max="1400" step="10" data-unit="px"></label>
        <label class="row"><span>Độ bo góc bong bóng</span><output></output><input type="range" data-key="radius" min="0" max="28" data-unit="px"></label>
        <label class="stack"><span>Tiêu đề tab trình duyệt</span><input type="text" data-key="tabTitle" maxlength="60" placeholder="Mặc định"></label>
        <label class="stack"><span>Biểu tượng tab (emoji)</span><input type="text" data-key="tabIcon" maxlength="4" placeholder="🌙"></label>
        <h3>Hiển thị giao diện</h3>
        <label class="switchrow"><span>Ẩn chọn model</span><span class="toggle"><input type="checkbox" data-key="hideModel"><i></i></span></label>
        <label class="switchrow"><span>Ẩn avatar trong chat</span><span class="toggle"><input type="checkbox" data-key="hideAvatars"><i></i></span></label>
        <label class="switchrow"><span>Ẩn nút đính kèm</span><span class="toggle"><input type="checkbox" data-key="hideAttach"><i></i></span></label>
        <label class="switchrow"><span>Ẩn logo ở thanh bên</span><span class="toggle"><input type="checkbox" data-key="hideBrand"><i></i></span></label>
        <label class="switchrow"><span>Tắt hiệu ứng chuyển động</span><span class="toggle"><input type="checkbox" data-key="noAnim"><i></i></span></label>
        <p class="fine"><b>Phím tắt:</b> Alt+Shift+T bật/tắt giao diện · Alt+Shift+N đổi ảnh · Alt+Shift+C mở/đóng bảng.</p>
      </div>
    </details>
  </div>

  <div class="tab" data-tab="profile">
    <div class="section-intro"><h2>Hồ sơ và sao lưu</h2><p>Lưu nhiều cách phối giao diện và quản lý bản sao dữ liệu.</p></div>
    <section class="content-group">
      <h3>Hồ sơ giao diện</h3>
      <label class="stack"><span>Tên hồ sơ mới</span><input type="text" id="profName" maxlength="24" placeholder="Ví dụ: Làm việc"></label>
      <button type="button" class="btn" id="profSave">Tạo hồ sơ từ bản xem trước</button>
      <div class="proflist" id="profList"></div>
      <p class="fine" id="profEmpty">Chưa có hồ sơ. Tạo hồ sơ từ cấu hình hiện tại.</p>
    </section>
    <section class="content-group">
      <h3>Tự đổi theo thời gian</h3>
      <label class="switchrow"><span>Dùng hồ sơ ban ngày và ban đêm</span><span class="toggle"><input type="checkbox" data-key="schedOn"><i></i></span></label>
      <label class="stack" data-when="schedOn=true"><span>Hồ sơ ban ngày</span><select data-key="schedDay" id="schedDay"></select><span class="time-label">Bắt đầu từ</span><input type="time" data-key="schedDayFrom"></label>
      <label class="stack" data-when="schedOn=true"><span>Hồ sơ ban đêm</span><select data-key="schedNight" id="schedNight"></select><span class="time-label">Bắt đầu từ</span><input type="time" data-key="schedNightFrom"></label>
      <p class="fine" data-when="schedOn=true">Hồ sơ đã lên lịch sẽ phủ lên giao diện hiện tại.</p>
    </section>
    <section class="content-group">
      <h3>Sao lưu và khôi phục</h3>
      <div class="button-row"><button type="button" class="btn" id="exportBtn">Xuất bản sao</button><button type="button" class="btn" id="importBtn">Nhập bản sao</button><input type="file" id="importFile" accept="application/json,.json" hidden></div>
      <p class="status" id="ioStatus" role="status"></p>
      <p class="fine">Bản sao bao gồm cấu hình xem trước, hồ sơ và thư viện ảnh. Nhập sẽ chỉ cập nhật bản nháp cho tới khi lưu.</p>
    </section>
    <details class="advanced">
      <summary>Khôi phục mặc định</summary>
      <div class="advanced-content"><p class="fine">Đưa cài đặt giao diện về mặc định trong bản xem trước. Hồ sơ và thư viện ảnh sẽ không bị xóa.</p><button type="button" id="reset" class="btn danger">Đặt lại cài đặt</button></div>
    </details>
  </div>
</main>

<footer>
  <p class="fine warn" id="saveWarn" role="alert" hidden></p>
  <div class="save-footer"><span id="saveStatus" data-state="saved">Đã lưu</span><div class="save-actions"><button type="button" id="cancelChanges" class="btn">Huỷ</button><button type="button" id="saveChanges" class="btn primary" disabled>Lưu thay đổi</button></div></div>
</footer>

<div class="cwx-confirm-backdrop" id="unsavedDialog" role="presentation" hidden>
  <div class="cwx-confirm" role="dialog" aria-modal="true" aria-labelledby="unsavedTitle">
    <h2 id="unsavedTitle">Có thay đổi chưa lưu</h2><p>Thay đổi này sẽ mất nếu bạn đóng bảng mà chưa lưu.</p>
    <div class="confirm-actions"><button type="button" class="btn" data-confirm="discard">Bỏ thay đổi</button><button type="button" class="btn" data-confirm="continue">Tiếp tục chỉnh sửa</button><button type="button" class="btn primary" data-confirm="save">Lưu thay đổi</button></div>
  </div>
</div>`;
