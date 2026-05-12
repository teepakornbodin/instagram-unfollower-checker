// === ส่วนที่ต้องแก้ไขก่อนรัน ===
const targetUser = ""; // <--- ใส่ชื่อ Username IG ที่ต้องการตรวจสอบในเครื่องหมายคำพูด เช่น "your_name"
// ==========================

(async () => {
  if (!targetUser) {
    console.error("❌ ข้อผิดพลาด: คุณยังไม่ได้ใส่ชื่อ Username ในบรรทัดแรก!");
    return;
  }

  console.log(`🚀 เริ่มต้นการตรวจสอบสำหรับ: ${targetUser}...`);

  try {
    // ดึงข้อมูล App ID และ User ID
    const userRes = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${targetUser}`,
      {
        headers: { "x-ig-app-id": "936619743392459" },
      },
    );
    const userData = await userRes.json();
    const userId = userData.data.user.id;

    const fetchAll = async (type) => {
      let items = [];
      let nextMaxId = "";
      let hasMore = true;
      console.log(`🔍 กำลังดึงข้อมูล ${type}...`);

      while (hasMore) {
        const url = `https://www.instagram.com/api/v1/friendships/${userId}/${type}/?count=50&max_id=${nextMaxId}`;
        const res = await fetch(url, {
          headers: { "x-ig-app-id": "936619743392459" },
        });
        const data = await res.json();

        items = items.concat(data.users.map((u) => u.username));
        nextMaxId = data.next_max_id;
        hasMore = !!nextMaxId;

        // หน่วงเวลา 1 วินาทีกันโดน IG บล็อก
        await new Promise((r) => setTimeout(r, 1000));
      }
      return items;
    };

    const following = await fetchAll("following");
    const followers = await fetchAll("followers");

    const nonFollowers = following.filter((u) => !followers.includes(u));

    console.log("✅ ตรวจสอบเสร็จสิ้น!");
    console.log(
      `สรุป: คุณฟอลเขาแต่เขาไม่ฟอลกลับทั้งหมด ${nonFollowers.length} คน`,
    );

    if (nonFollowers.length > 0) {
      console.table(
        nonFollowers.map((name) => ({ รายชื่อที่ไม่ฟอลกลับ: name })),
      );
    } else {
      console.log("✨ ยินดีด้วย! ทุกคนที่คุณฟอล เขาฟอลคุณกลับหมดเลย");
    }
  } catch (err) {
    console.error("❌ เกิดข้อผิดพลาดในการดึงข้อมูล:", err);
    console.log(
      "คำแนะนำ: 1. ตรวจสอบชื่อ Username 2. ล็อกอิน IG ใน Chrome 3. ลองรีเฟรชหน้าเว็บแล้วรันใหม่",
    );
  }
})();
