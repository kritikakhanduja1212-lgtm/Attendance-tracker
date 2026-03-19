# Troubleshooting Guide

## Frontend Issues

### Dashboard Not Loading

**Symptoms:** Blank page or 404 error

**Solutions:**
1. Check browser console for errors
2. Verify web server is running on port 8000
3. Check file permissions: `chmod -R 755 /var/www/attendance-tracker/`
4. Clear browser cache: Ctrl+Shift+Delete
5. Check CORS headers: `curl -i http://localhost:8000/`

### API Connection Failed

**Symptoms:** "Cannot connect to API" error

**Solutions:**
1. Verify backend is running: `curl http://localhost:8080/api/auth/health`
2. Check firewall: `sudo ufw status`
3. Verify API URL in config: `http://localhost:8080/api`
4. Check network connectivity: `ping localhost`
5. Review browser console for CORS errors

### Login Not Working

**Symptoms:** Login button doesn't respond or shows error

**Solutions:**
1. Verify credentials are correct
2. Check backend logs: `tail -f logs/attendance-tracker.log`
3. Verify database connection
4. Check JWT token generation
5. Clear localStorage: `localStorage.clear()`

### Attendance Records Not Displaying

**Symptoms:** Empty attendance table or loading spinner stuck

**Solutions:**
1. Check API response: `curl http://localhost:8080/api/students/attendance`
2. Verify JWT token is valid
3. Check cache: `cacheManager.getStats()`
4. Verify data exists in database
5. Check browser console for errors

### Notifications Not Appearing

**Symptoms:** No notifications received

**Solutions:**
1. Check notification manager connection: `notificationManager.getStatus()`
2. Verify SSE endpoint: `curl http://localhost:8080/api/notifications/stream`
3. Check browser console for connection errors
4. Verify token is included in request
5. Check firewall for port blocking

### Offline Mode Not Working

**Symptoms:** Cannot access data when offline

**Solutions:**
1. Check IndexedDB support: `window.indexedDB`
2. Verify offline manager initialized
3. Check browser storage quota
4. Clear IndexedDB: `indexedDB.deleteDatabase('AttendanceTrackerDB')`
5. Check offline manager status: `offlineManager.getStatus()`

## Backend Issues

### Backend Won't Start

**Symptoms:** Application fails to start or crashes immediately

**Solutions:**
1. Check Java version: `java -version`
2. Verify port 8080 is available: `lsof -i :8080`
3. Check logs: `tail -f logs/attendance-tracker.log`
4. Verify database connection
5. Check application.properties configuration

### Database Connection Failed

**Symptoms:** "Cannot connect to database" error

**Solutions:**
1. Verify MySQL/PostgreSQL is running
2. Check credentials in application.properties
3. Test connection: `mysql -u user -p -h localhost`
4. Verify database exists: `SHOW DATABASES;`
5. Check firewall: `sudo ufw allow 3306`

### API Endpoints Returning 404

**Symptoms:** "Not found" error for valid endpoints

**Solutions:**
1. Verify endpoint path is correct
2. Check controller mapping
3. Verify request method (GET, POST, etc.)
4. Check request headers
5. Review backend logs

### JWT Token Issues

**Symptoms:** "Invalid token" or "Token expired" errors

**Solutions:**
1. Verify token is included in Authorization header
2. Check token format: `Bearer <token>`
3. Verify token expiration time
4. Check JWT secret in application.properties
5. Refresh token: `POST /auth/refresh-token`

### Database Queries Slow

**Symptoms:** API responses take too long

**Solutions:**
1. Check database indexes: `SHOW INDEX FROM attendance;`
2. Analyze query performance: `EXPLAIN SELECT ...`
3. Check database logs for slow queries
4. Optimize queries
5. Increase database resources

### Out of Memory Error

**Symptoms:** "OutOfMemoryError" in logs

**Solutions:**
1. Increase JVM heap size: `export JAVA_OPTS="-Xmx2g"`
2. Check for memory leaks
3. Monitor memory usage: `jps -l` and `jmap`
4. Optimize queries to reduce memory usage
5. Increase server RAM

## Authentication Issues

### Login Fails with Valid Credentials

**Symptoms:** "Invalid credentials" error despite correct username/password

**Solutions:**
1. Verify user exists in database
2. Check password hashing algorithm
3. Verify user role is correct
4. Check user approval status
5. Review authentication logs

### Session Expires Too Quickly

**Symptoms:** User logged out unexpectedly

**Solutions:**
1. Check JWT expiration time in application.properties
2. Verify token refresh mechanism
3. Check session timeout configuration
4. Review token manager logs
5. Increase expiration time if needed

### Cannot Refresh Token

**Symptoms:** "Token refresh failed" error

**Solutions:**
1. Verify refresh token endpoint exists
2. Check refresh token validity
3. Verify request includes refresh token
4. Check backend logs
5. Manually re-login

## Authorization Issues

### Access Denied Error

**Symptoms:** "You do not have permission" error

**Solutions:**
1. Verify user role
2. Check role-based permissions
3. Verify user is approved
4. Check access control configuration
5. Review authorization logs

### Cannot Access Student Data

**Symptoms:** "Unauthorized access" error for own data

**Solutions:**
1. Verify user ID matches requested data
2. Check data isolation rules
3. Verify JWT token includes user ID
4. Check access control implementation
5. Review data isolation logs

### Admin Cannot Access Resources

**Symptoms:** Admin user cannot access admin panel

**Solutions:**
1. Verify user role is ADMIN
2. Check admin permissions
3. Verify user is approved
4. Check role-based access control
5. Review authorization logs

## Performance Issues

### Dashboard Loads Slowly

**Symptoms:** Dashboard takes more than 5 seconds to load

**Solutions:**
1. Check network latency: `ping localhost`
2. Verify API response time
3. Check cache effectiveness
4. Optimize database queries
5. Enable gzip compression

### High CPU Usage

**Symptoms:** Server CPU usage is consistently high

**Solutions:**
1. Check running processes: `top`
2. Profile application: `jprofile`
3. Optimize hot spots
4. Check for infinite loops
5. Increase server resources

### High Memory Usage

**Symptoms:** Server memory usage is consistently high

**Solutions:**
1. Check memory leaks: `jmap -heap`
2. Monitor garbage collection
3. Optimize data structures
4. Increase heap size
5. Reduce cache size

## Data Issues

### Attendance Records Missing

**Symptoms:** Expected attendance records not displayed

**Solutions:**
1. Verify data exists in database
2. Check date range filter
3. Verify user has access to data
4. Check data isolation rules
5. Review database logs

### Incorrect Attendance Percentage

**Symptoms:** Attendance percentage calculation is wrong

**Solutions:**
1. Verify attendance records are correct
2. Check calculation logic
3. Verify total classes count
4. Check for duplicate records
5. Review calculation logs

### Duplicate Records

**Symptoms:** Same attendance marked multiple times

**Solutions:**
1. Check for duplicate prevention logic
2. Verify unique constraints in database
3. Check bulk marking logic
4. Review transaction handling
5. Clean up duplicates

## Notification Issues

### Notifications Not Sent

**Symptoms:** Users don't receive notifications

**Solutions:**
1. Verify notification service is running
2. Check notification queue
3. Verify user preferences
4. Check notification logs
5. Test notification manually

### Notifications Delayed

**Symptoms:** Notifications arrive late

**Solutions:**
1. Check notification queue size
2. Verify SSE connection
3. Check server load
4. Optimize notification processing
5. Increase worker threads

## Offline Issues

### Offline Queue Not Syncing

**Symptoms:** Queued requests not synced when online

**Solutions:**
1. Check offline manager status
2. Verify online event listener
3. Check queued requests: `offlineManager.getQueuedRequests()`
4. Verify API endpoints are accessible
5. Check browser console for errors

### Cached Data Not Available Offline

**Symptoms:** Cannot access data when offline

**Solutions:**
1. Verify data was cached
2. Check IndexedDB: `offlineManager.getCachedData(key)`
3. Verify cache expiration
4. Check browser storage quota
5. Clear and recache data

## Security Issues

### Suspicious Login Attempts

**Symptoms:** Multiple failed login attempts

**Solutions:**
1. Check authentication logs
2. Verify rate limiting is enabled
3. Check for brute force attacks
4. Review IP addresses
5. Consider blocking suspicious IPs

### Token Exposure

**Symptoms:** Token visible in logs or URLs

**Solutions:**
1. Verify token is not logged
2. Check URL parameters
3. Verify HTTPS is enabled
4. Review security headers
5. Implement token masking

### CORS Errors

**Symptoms:** "CORS policy" error in browser

**Solutions:**
1. Verify CORS configuration
2. Check allowed origins
3. Verify request headers
4. Check preflight requests
5. Review CORS logs

## Debugging Tips

### Enable Debug Logging

```javascript
// Frontend
console.log(studentDashboard.getDashboardInfo());
console.log(httpClient.getTokenInfo());
console.log(cacheManager.getStats());

// Backend
logging.level.com.banasthali.attendance=DEBUG
```

### Check Network Requests

```bash
# Monitor network traffic
curl -v http://localhost:8080/api/endpoint

# Check response headers
curl -i http://localhost:8080/api/endpoint
```

### Database Debugging

```sql
-- Check user data
SELECT * FROM user WHERE username = 'student@example.com';

-- Check attendance records
SELECT * FROM attendance WHERE student_id = 1;

-- Check logs
SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT 10;
```

### Browser DevTools

1. Open DevTools: F12
2. Check Console for errors
3. Check Network tab for API calls
4. Check Application tab for localStorage/IndexedDB
5. Check Performance tab for slow operations

## Getting Help

If you cannot resolve the issue:

1. Check logs: `tail -f logs/attendance-tracker.log`
2. Review error messages carefully
3. Check this troubleshooting guide
4. Review API documentation
5. Contact development team with:
   - Error message
   - Steps to reproduce
   - Browser/OS information
   - Backend logs
   - Network requests (from DevTools)
