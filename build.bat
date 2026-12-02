@echo off
echo Building backend...
set JAVA="C:\Program Files\Java\jdk-17\bin\java.exe"
set MVN_JAR=%~dp0apache-maven-3.9.6\boot\plexus-classworlds-2.7.0.jar
set MVN_CONF=%~dp0apache-maven-3.9.6\bin\m2.conf
set MVN_HOME=%~dp0apache-maven-3.9.6
set PROJ=%~dp0backend
%JAVA% -Dfile.encoding=UTF-8 -classpath "%MVN_JAR%" "-Dclassworlds.conf=%MVN_CONF%" "-Dmaven.home=%MVN_HOME%" "-Dmaven.multiModuleProjectDirectory=%PROJ%" org.codehaus.plexus.classworlds.launcher.Launcher -f "%PROJ%\pom.xml" package -DskipTests
echo Done!
pause
