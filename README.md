# Job Tracker

A simple application created to store, display, and manage job applications, to track their progress. 

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download) (or newer)
- [SQL Server](https://www.microsoft.com/sql-server) (express can be used too)


### Installing

1. Clone the repo

```
git clone https://www.github.com/Pancham674/JobTracker.git
cd JobTracker
```

2. Restore NuGet packages
```
dotnet restore
```

3. Use database schema
```
dotnet ef database update --project ".\JobTracker.Server\JobTracker.Server.csproj"
```

4. Locally run the project
```
dotnet run --project ".\JobTracker.Server\JobTracker.Server.csproj" ".\JobTracker.Client\JobTracker.Client.esproj"
```

## Built With

- [React](https://reactjs.org/) - Frontend Framework
- [Entity Framework](https://docs.microsoft.com/en-us/ef/) - ORM tool
- [Microsoft ASP.NET](https://dotnet.microsoft.com/apps/aspnet) - Backend Web API Framework

## Images
![Homepage with jobs](docs/img/home.png)
![Edit page](docs/img/edit.png)
![Jobs details on homepage](docs/img/home_details.png)
