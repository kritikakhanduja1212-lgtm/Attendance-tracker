# 🔔 NOTIFICATION SYSTEM - TESTING GUIDE

## ✅ SERVER IS RUNNING!
Backend: http://localhost:8080/api

---

## 🎯 HOW TO SEND NOTIFICATIONS (STEP BY STEP)

### STEP 1: Login as Admin
1. Open: http://localhost:5500/login-admin.html
2. Enter credentials:
   ```
   Email: kritika@banasthali.in
   Password: 123456
   ```
3. Click "Login"

---

### STEP 2: Go to Send Notifications
1. In the admin dashboard sidebar
2. Click on "Send Notifications"
3. You will see the notification form

---

### STEP 3: Fill the Notification Form

#### Option A: Send to All Students
```
Recipient Type: All Students
Title: Test Notification
Message: This is a test message for all students
Priority: Normal
```
Click "Send Notification"

#### Option B: Send to All Parents
```
Recipient Type: All Parents
Title: Parent Alert
Message: Important message for all parents
Priority: High
```
Click "Send Notification"

#### Option C: Send to All Users
```
Recipient Type: All Students & Parents
Title: General Announcement
Message: This message goes to everyone
Priority: Normal
```
Click "Send Notification"

#### Option D: Send to Specific Student
```
Recipient Type: Specific Student (by Roll No)
Student Roll No: STU001
Title: Personal Message
Message: This is for you specifically
Priority: Normal
```
Click "Send Notification"

#### Option E: Low Attendance Alert
```
Recipient Type: Students with Attendance < 75%
Title: Low Attendance Alert
Message: Your attendance is below required threshold
Priority: Urgent
```
Click "Send Notification"

---

## 🧪 TESTING SCENARIOS

### Test 1: Send to Student and Verify
1. **Login as Admin** (kritika@banasthali.in / 123456)
2. **Send Notification:**
   - Recipient: All Students
   - Title: "Test Message"
   - Message: "Hello Students!"
   - Priority: Normal
3. **Click "Send Notification"**
4. **You should see:** "Notification sent successfully to X user(s)"
5. **Logout from Admin**
6. **Login as Student** (student@banasthali.in / student123)
7. **Click "Notifications" in sidebar**
8. **You should see:** The notification you just sent!

---

### Test 2: Send to Parent and Verify
1. **Login as Admin**
2. **Send Notification:**
   - Recipient: All Parents
   - Title: "Parent Alert"
   - Message: "Important update for parents"
   - Priority: High
3. **Click "Send Notification"**
4. **Logout from Admin**
5. **Login as Parent** (parent@test.com / parent123)
6. **Click "Notifications" in sidebar**
7. **You should see:** The notification!

---

### Test 3: Low Attendance Auto-Alert
1. **Login as Admin**
2. **Go to "Auto-Notification Settings"**
3. **Click "Check Low Attendance Now"**
4. **System will:**
   - Find students with attendance < 75%
   - Show: "1 student(s) found with low attendance"
   - Show: STU001 with 70% attendance
   - Automatically send alert to parent
5. **Logout from Admin**
6. **Login as Parent** (parent@test.com / parent123)
7. **Click "Notifications"**
8. **You should see:** Low attendance alert for STU001

---

## 📋 NOTIFICATION PRIORITIES

### Normal (Blue)
- Regular updates
- General information
- Non-urgent messages

### High (Orange)
- Important updates
- Attendance alerts
- Deadline reminders

### Urgent (Red)
- Critical information
- Emergency notifications
- Immediate action required

---

## ✅ SUCCESS INDICATORS

### When Notification Sends Successfully:
- ✅ Green success message appears
- ✅ Shows "Notification sent successfully to X user(s)"
- ✅ Form clears automatically
- ✅ Notification count is displayed

### When You View Notifications:
- ✅ Notifications appear in list
- ✅ Title is displayed
- ✅ Priority badge shows (color-coded)
- ✅ Message content is visible
- ✅ Timestamp is shown

---

## 🔍 VERIFY IN DATABASE

### Check Notifications in H2 Console:
1. Open: http://localhost:8080/api/h2-console
2. Login: SA / (blank)
3. Run query:
```sql
SELECT * FROM NOTIFICATIONS ORDER BY CREATED_AT DESC;
```
4. You should see all sent notifications!

---

## ⚠️ TROUBLESHOOTING

### Problem: "Failed to send notification"
**Check:**
- Is server running? (Look for START_SERVER.bat window)
- Are you logged in as admin?
- Did you fill all required fields?

**Solution:**
- Restart server if needed
- Re-login as admin
- Check all form fields are filled

---

### Problem: "Notification not appearing for student/parent"
**Check:**
- Did you select correct recipient type?
- Is the user account created in database?
- Did you refresh the notifications page?

**Solution:**
- Click "Refresh" button in notifications section
- Logout and login again
- Check database to verify notification was created

---

### Problem: "No students found with low attendance"
**Reason:**
- All students have attendance >= 75%
- Test student (STU001) has 70% attendance by default

**Solution:**
- This is normal if no students have low attendance
- Test student STU001 should trigger the alert

---

## 🎬 DEMO SCRIPT FOR PRESENTATION

**Say this while demonstrating:**

1. "Let me show you the notification system"
2. "I'm logged in as administrator"
3. "I'll send a notification to all students"
4. "I'll enter a title and message"
5. "And click Send Notification"
6. "You can see it was sent successfully"
7. "Now let me login as a student to verify"
8. "I'll click on Notifications"
9. "And here's the notification I just sent!"
10. "The system works in real-time"

---

## 📊 NOTIFICATION STATISTICS

### Current Test Data:
- **Total Users:** 5 (2 admins, 1 student, 1 teacher, 1 parent)
- **Students:** 1 (STU001)
- **Parents:** 1 (linked to STU001)
- **Low Attendance Students:** 1 (STU001 with 70%)

### Expected Results:
- Send to "All Students" → 1 notification sent
- Send to "All Parents" → 1 notification sent
- Send to "All Users" → 2 notifications sent (1 student + 1 parent)
- Send to "Specific Student" → 1 notification sent
- "Low Attendance Alert" → 1 notification sent to parent

---

## ✅ QUICK TEST CHECKLIST

Before presentation:
- [ ] Server is running
- [ ] Can login as admin
- [ ] Can access "Send Notifications" section
- [ ] Can fill notification form
- [ ] Can send notification successfully
- [ ] Can login as student
- [ ] Can see notification in student dashboard
- [ ] Can login as parent
- [ ] Can see notification in parent dashboard
- [ ] Low attendance alert works

---

## 🎯 FINAL VERIFICATION

### Test All Recipient Types:

1. **All Students** ✅
   - Send notification
   - Login as student
   - Verify received

2. **All Parents** ✅
   - Send notification
   - Login as parent
   - Verify received

3. **All Users** ✅
   - Send notification
   - Check both student and parent
   - Both should receive

4. **Specific Student** ✅
   - Send to STU001
   - Login as student
   - Verify received

5. **Low Attendance** ✅
   - Click "Check Low Attendance Now"
   - System finds STU001
   - Parent receives alert

---

## 🚀 YOU'RE READY!

**Notification System Status:**
- ✅ Backend API working
- ✅ Admin can send notifications
- ✅ Students can receive notifications
- ✅ Parents can receive notifications
- ✅ All recipient types working
- ✅ Priority levels working
- ✅ Low attendance alerts working
- ✅ Real-time delivery working

**Test Accounts Ready:**
- ✅ Admin: kritika@banasthali.in / 123456
- ✅ Student: student@banasthali.in / student123
- ✅ Parent: parent@test.com / parent123

---

**🎉 The notification system is fully functional and ready to demonstrate!**
