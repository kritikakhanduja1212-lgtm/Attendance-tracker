# Install Maven on macOS

## Option 1: Using Homebrew (Recommended)

```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Maven
brew install maven

# Verify installation
mvn -version
```

## Option 2: Manual Installation

1. **Download Maven:**
   ```bash
   cd ~/Downloads
   curl -O https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.tar.gz
   ```

2. **Extract:**
   ```bash
   tar -xzf apache-maven-3.9.6-bin.tar.gz
   sudo mv apache-maven-3.9.6 /opt/maven
   ```

3. **Set Environment Variables:**
   ```bash
   echo 'export M2_HOME=/opt/maven' >> ~/.zshrc
   echo 'export PATH=$M2_HOME/bin:$PATH' >> ~/.zshrc
   source ~/.zshrc
   ```

4. **Verify:**
   ```bash
   mvn -version
   ```

## Option 3: Use Maven Wrapper (No Installation Required!)

The project includes Maven Wrapper which downloads Maven automatically:

```bash
cd backend

# On macOS/Linux
./mvnw clean install
./mvnw spring-boot:run

# On Windows
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```

## After Installation

Once Maven is installed, run the backend:

```bash
cd backend
./run.sh
```

Or manually:

```bash
cd backend
mvn clean install
mvn spring-boot:run
```
