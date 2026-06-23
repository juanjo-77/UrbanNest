FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["UrbanNest.API/UrbanNest.API.csproj", "UrbanNest.API/"]
COPY ["UrbanNest.Application/UrbanNest.Application.csproj", "UrbanNest.Application/"]
COPY ["UrbanNest.Domain/UrbanNest.Domain.csproj", "UrbanNest.Domain/"]
COPY ["UrbanNest.Infrastructure/UrbanNest.Infrastructure.csproj", "UrbanNest.Infrastructure/"]
RUN dotnet restore "UrbanNest.API/UrbanNest.API.csproj"
COPY . .
RUN dotnet build "UrbanNest.API/UrbanNest.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "UrbanNest.API/UrbanNest.API.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "UrbanNest.API.dll"]
